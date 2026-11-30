
import { STATIC_SIGNS, DYNAMIC_SIGNS } from "./sign-data.js";
import { playSFX } from "./audio.js";

const MEDIAPIPE_WASM  = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const GESTURE_MODEL   = "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task";

const MOTION_FRAMES    = 16;   
const MOTION_BUFFER_MAX = 24;  
const STATIC_THRESHOLD  = 0.93;
const DYNAMIC_THRESHOLD = 0.90;

//dont touch


export const SignManager = (() => {
    const hud         = document.getElementById("sign-cam-hud");
    const video       = document.getElementById("sign-video");
    const statusEl    = document.getElementById("sign-status");
    const detectedEl  = document.getElementById("sign-detected");
    const promptEl    = document.getElementById("sign-prompt");
    const progressEl  = document.getElementById("sign-progress-fill");
    const camCheckbox = document.getElementById("opt-cam");
    const closeBtn    = document.getElementById("sign-cam-close");

    // the state
    const motionBuffer = [];
    let latestPoseVector = null;
    let recognizer = null;
    let stream = null;
    let isRunning = false;
    let lastVideoTime = -1;
    let activeChallenge = null; 
    let holdStartTime = null;

    
    //DONNNNTTT TOUCHHHHH

    // friggin magic, use vector data from hands to detect hand signs
    function extractPoseVector(landmarksList, handednesses) {
        if (!landmarksList || landmarksList.length === 0) return null;

        // keep hands in a stable order (Left, then Right)
        const hands = landmarksList.map((landmarks, i) => ({
            landmarks,
            side: handednesses?.[i]?.[0]?.categoryName || (i === 0 ? "Left" : "Right")
        }));
        hands.sort((a, b) => a.side.localeCompare(b.side));

        const wrist = hands[0].landmarks[0];
        const middleKnuckle = hands[0].landmarks[9];
        const palmScale = Math.hypot(
            middleKnuckle.x - wrist.x,
            middleKnuckle.y - wrist.y,
            middleKnuckle.z - wrist.z
        ) || 1;

        //lowky dont even know
        const raw = [];
        for (let h = 0; h < 2; h++) {
            if (hands[h]) {
                for (const point of hands[h].landmarks) {
                    raw.push(
                        (point.x - wrist.x) / palmScale,
                        (point.y - wrist.y) / palmScale,
                        (point.z - wrist.z) / palmScale
                    );
                }
            } else {
                for (let k = 0; k < 63; k++) raw.push(0);
            }
        }

        //mathhhhhh
        const length = Math.hypot(...raw) || 1;
        return raw.map((v) => v / length);
    }

    // math magic, respectfully i choose to not understand ts
    function cosineSimilarity(vecA, vecB) {
        if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
        let dot = 0;
        for (let i = 0; i < vecA.length; i++) dot += vecA[i] * vecB[i];
        return dot;
    }

    function resampleSequence(frames, targetCount = MOTION_FRAMES) {
        if (!frames || frames.length < 6) return null;

        const flat = [];
        for (let i = 0; i < targetCount; i++) {
            const idx = Math.min(
                Math.floor((i / (targetCount - 1)) * (frames.length - 1)),
                frames.length - 1
            );
            flat.push(...frames[idx]);
        }

        const length = Math.hypot(...flat) || 1;
        return flat.map((v) => v / length);
    }

    // find best match i think
    function bestMatch(vector, library, threshold) {
        let bestLabel = null;
        let bestScore = threshold;

        for (const [label, saved] of Object.entries(library)) {
            const score = cosineSimilarity(vector, saved);
            if (score > bestScore) {
                bestScore = score;
                bestLabel = label;
            }
        }
        return bestLabel ? { label: bestLabel, confidence: bestScore } : null;
    }

    // match the signs
    const matchStaticSign  = (liveVec) => bestMatch(liveVec, STATIC_SIGNS, STATIC_THRESHOLD);
    const matchDynamicSign = () => {
        const liveSeq = resampleSequence(motionBuffer);
        return liveSeq ? bestMatch(liveSeq, DYNAMIC_SIGNS, DYNAMIC_THRESHOLD) : null;
    };

    // Function just to record the vector data

    // record static
    function recordStatic(label) {
        if (!latestPoseVector) {
            console.warn("No hand detected");
            return;
        }
        STATIC_SIGNS[label] = latestPoseVector;
        console.log(`Saved static sign "${label}". Copy this into STATIC_SIGNS:\n"${label}": ${JSON.stringify(latestPoseVector)},`);
    }

    //record motion
    function recordMotion(label, durationMs = 1500) {
        console.log(`Recording "${label}" in 1 second... get ready!`);
        setTimeout(() => {
            const captured = [];
            const interval = setInterval(() => {
                if (latestPoseVector) captured.push(latestPoseVector);
            }, 50);

            setTimeout(() => {
                clearInterval(interval);
                const sequenceVec = resampleSequence(captured);
                if (!sequenceVec) {
                    console.warn("Not enough hand frames captured.");
                    return;
                }
                DYNAMIC_SIGNS[label] = sequenceVec;
                console.log(`Saved moving sign "${label}". Copy this into DYNAMIC_SIGNS:\n"${label}": ${JSON.stringify(sequenceVec)},`);
            }, durationMs);
        }, 1000);
    }


    //CAMERAAAAA
    //CAMERAAAAA
    //CAMERAAAAA
    //yeahhh idk
    async function initModel() {
        if (recognizer) return;
        statusEl.textContent = "Loading AI model...";

        //moved from top
        const { FilesetResolver, GestureRecognizer } = await import(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs"
        );

        const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);
        recognizer = await GestureRecognizer.createFromOptions(vision, {
            baseOptions: { modelAssetPath: GESTURE_MODEL, delegate: "GPU" },
            runningMode: "VIDEO",
            numHands: 2
        });
    }

    async function startCameraNow({ silentHud = false, mirrorVideo = null } = {}) {
        if (isRunning) {
            if (mirrorVideo && stream) {
                mirrorVideo.srcObject = stream;
                await mirrorVideo.play().catch(() => {});
            }
            return;
        }

        if (!silentHud) {
            hud.hidden = false;
            if (camCheckbox) camCheckbox.checked = true;
        }

        try {
            await initModel();
            statusEl.textContent = "Requesting camera...";

            stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 320, height: 240, facingMode: "user" },
                audio: false
            });

            video.srcObject = stream;
            await video.play();

            if (mirrorVideo) {
                mirrorVideo.srcObject = stream;
                await mirrorVideo.play();
            }

            isRunning = true;
            statusEl.textContent = "Camera Active";
            requestAnimationFrame(detectLoop);
        } catch (err) {
            statusEl.textContent = "Camera blocked/unavailable";
            console.error(err);
            throw err;
        }
    }

    // starts run one at a time so a double click can't open two streams
    let startQueue = Promise.resolve();
    function startCamera(options) {
        const run = startQueue.then(() => startCameraNow(options));
        startQueue = run.catch(() => {});
        return run;
    }

    function stopCamera() {
        isRunning = false;
        if (stream) {
            stream.getTracks().forEach((track) => track.stop());
            stream = null;
        }
        video.srcObject = null;
        hud.hidden = true;
        if (camCheckbox) camCheckbox.checked = false;
        latestPoseVector = null;
        motionBuffer.length = 0;
        resetHold();
    }

    // CHALLENGESS from handsigns
    function resetHold() {
        holdStartTime = null;
        if (progressEl) progressEl.style.width = "0%";
        activeChallenge?.onProgress?.(0);
    }

    function setChallenge(challenge) {
        activeChallenge = challenge || null;
        resetHold();

        if (promptEl) {
            promptEl.textContent = challenge
                ? challenge.prompt || `Sign: ${challenge.sign}`
                : "Free Mode";
        }
    }

    //yeyy complete
    function completeChallenge() {
        const completed = activeChallenge;
        setChallenge(null);
        playSFX("beginning");
        completed.onSuccess?.();
    }

    function evaluateSign(detectedSign, builtinGesture = null) {
        if (!activeChallenge) return;

        const target = String(activeChallenge.sign);
        const isMatch = target === "Thumb_Up"
            ? builtinGesture === "Thumb_Up"  
            : detectedSign === target;

        const isMotionSign = Boolean(DYNAMIC_SIGNS[target]);

        if (!isMatch) {
            if (!isMotionSign) resetHold();
            return;
        }

        if (isMotionSign) {
            motionBuffer.length = 0;
            completeChallenge();
            return;
        }

        if (!holdStartTime) holdStartTime = performance.now();

        const holdDuration = activeChallenge.holdMs || 1000;
        const progress = Math.min((performance.now() - holdStartTime) / holdDuration, 1);
        progressEl.style.width = `${Math.round(progress * 100)}%`;
        activeChallenge.onProgress?.(progress);

        if (progress >= 1) completeChallenge();
    }

    // loop per frame
    function detectLoop() {
        if (!isRunning) return;

        // only analyse when the video has a new frame
        if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            const results = recognizer.recognizeForVideo(video, performance.now());

            tempRecorderTick(results); //TEMP DELETE THIS LATER


            if (results.landmarks?.length > 0) {
                latestPoseVector = extractPoseVector(results.landmarks, results.handednesses);
                if (latestPoseVector) {
                    motionBuffer.push(latestPoseVector);
                    if (motionBuffer.length > MOTION_BUFFER_MAX) motionBuffer.shift();
                }

                const staticMatch  = matchStaticSign(latestPoseVector);
                const dynamicMatch = matchDynamicSign();

                const topGesture = results.gestures?.[0]?.[0];
                const builtinGesture = (topGesture && topGesture.categoryName !== "None" && topGesture.score > 0.6)
                    ? topGesture.categoryName
                    : null;

                const detectedSign = dynamicMatch?.label || staticMatch?.label || null;

                detectedEl.textContent = detectedSign
                    ? `Sign: ${detectedSign}`
                    : builtinGesture
                        ? `Gesture: ${builtinGesture}`
                        : `${results.landmarks.length} hand(s) tracked`;

                evaluateSign(detectedSign, builtinGesture);
            } else {
                latestPoseVector = null;
                motionBuffer.length = 0;
                detectedEl.textContent = "No hand";
                resetHold();
            }
        }

        requestAnimationFrame(detectLoop);
    }

    // turn on the camera hud from acc checkbox
    camCheckbox?.addEventListener("change", () => {
        camCheckbox.checked ? startCamera() : stopCamera();
    });
    closeBtn?.addEventListener("click", stopCamera);

    return { startCamera, stopCamera, setChallenge, recordStatic, recordMotion };
})();

// for recording signs from the browser console
window.SignManager = SignManager;



// ==================== TEMPORARY SIGN RECORDER (DELETE LATER) ====================
const TEMP_CONFIG = {
    staticDelayMs: 2000,     // 2s delay before static snapshot
    dynamicDelayMs: 2000,    // 2s get-ready countdown before dynamic timer starts
    dynamicDurationMs: 1500, // 1.5s active recording timer for dynamic motion
    dynamicFrames: 16
};

const tempRec = {
    mode: null,        // "static" | "dynamic" | null
    phase: "idle",     // "idle" | "countdown" | "recording"
    phaseEnd: 0,
    frames: []
};

function setTempHudText(text) {
    const promptEl = document.getElementById("sign-prompt");
    if (promptEl) promptEl.textContent = text;
}

function buildTempPoseVector(results) {
    const landmarksList = results?.landmarks || [];
    if (!landmarksList.length) return null;

    const hands = landmarksList.map((lm, i) => ({
        side: results.handednesses?.[i]?.[0]?.categoryName || (i === 0 ? "Left" : "Right"),
        lm
    }));
    hands.sort((a, b) => (a.side === b.side ? 0 : a.side === "Left" ? -1 : 1));

    const origin = hands[0].lm[0];
    const raw = new Array(126).fill(0);

    hands.slice(0, 2).forEach((hand, hIdx) => {
        const offset = hIdx * 63;
        hand.lm.forEach((pt, pIdx) => {
            raw[offset + pIdx * 3]     = pt.x - origin.x;
            raw[offset + pIdx * 3 + 1] = pt.y - origin.y;
            raw[offset + pIdx * 3 + 2] = pt.z - origin.z;
        });
    });

    const len = Math.hypot(...raw) || 1;
    return raw.map((v) => v / len);
}

function finalizeDynamicFrames(frames) {
    const flat = [];
    for (let i = 0; i < TEMP_CONFIG.dynamicFrames; i++) {
        const idx = Math.min(
            frames.length - 1,
            Math.round((i / (TEMP_CONFIG.dynamicFrames - 1)) * (frames.length - 1))
        );
        flat.push(...frames[idx]);
    }
    const len = Math.hypot(...flat) || 1;
    return flat.map((v) => v / len);
}

window.addEventListener("keydown", (e) => {
    if (e.repeat || ["INPUT", "TEXTAREA"].includes(e.target?.tagName)) return;

    if (e.code === "Digit1") {
        tempRec.mode = "static";
        tempRec.phase = "countdown";
        tempRec.phaseEnd = performance.now() + TEMP_CONFIG.staticDelayMs;
        tempRec.frames = [];
    } else if (e.code === "Digit2") {
        tempRec.mode = "dynamic";
        tempRec.phase = "countdown";
        tempRec.phaseEnd = performance.now() + TEMP_CONFIG.dynamicDelayMs;
        tempRec.frames = [];
    } else if (e.code === "Escape" && tempRec.phase !== "idle") {
        tempRec.phase = "idle";
        tempRec.mode = null;
        setTempHudText("Recording cancelled");
    }
});

function tempRecorderTick(results) {
    if (tempRec.phase === "idle") return;

    const now = performance.now();
    const vec = buildTempPoseVector(results);

    // 1. Pre-record countdown (both static and dynamic)
    if (tempRec.phase === "countdown") {
        const left = Math.max(0, (tempRec.phaseEnd - now) / 1000);
        if (left > 0) {
            setTempHudText(`${tempRec.mode.toUpperCase()} in ${left.toFixed(1)}s...`);
            return;
        }

        if (tempRec.mode === "static") {
            tempRec.phase = "idle";
            if (!vec) {
                setTempHudText("No hand seen — press 1 again");
                console.warn("[TEMP REC] Static capture failed: no hand detected.");
                return;
            }
            setTempHudText("STATIC saved! Check Console (F12)");
            console.log(`"new_static": ${JSON.stringify(vec)},`);
            return;
        }

        // Switch dynamic into active timed recording
        tempRec.phase = "recording";
        tempRec.phaseEnd = now + TEMP_CONFIG.dynamicDurationMs;
    }

    // 2. Active timed recording (dynamic only)
    if (tempRec.phase === "recording") {
        if (vec) tempRec.frames.push(vec);

        const remaining = Math.max(0, (tempRec.phaseEnd - now) / 1000);
        const total = TEMP_CONFIG.dynamicDurationMs / 1000;
        const elapsed = (total - remaining).toFixed(1);
        setTempHudText(`REC DYNAMIC: ${elapsed}s / ${total.toFixed(1)}s`);

        if (remaining <= 0) {
            tempRec.phase = "idle";
            if (tempRec.frames.length < 4) {
                setTempHudText("Too few frames — press 2 again");
                console.warn("[TEMP REC] Dynamic capture failed: keep hand in frame.");
                return;
            }
            const dynamicVec = finalizeDynamicFrames(tempRec.frames);
            setTempHudText(`DYNAMIC saved (${tempRec.frames.length} frames)! Check Console`);
            console.log(`"new_dynamic": ${JSON.stringify(dynamicVec)},`);
        }
    }
}
// ================== END TEMPORARY SIGN RECORDER ==================