import { STATIC_SIGNS, DYNAMIC_SIGNS } from "./sign-data.js";
import { playSFX } from "./audio.js";

const MEDIAPIPE_WASM  = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const GESTURE_MODEL   = "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task";

const MOTION_FRAMES     = 16;
const MOTION_WINDOW_MS  = 1600;
const STATIC_THRESHOLD  = 0.93;
const DYNAMIC_THRESHOLD = 0.86;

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
    let latestHands = null;
    let latestPoseVector = null;
    let recognizer = null;
    let stream = null;
    let isRunning = false;
    let lastVideoTime = -1;
    let activeChallenge = null;
    let holdStartTime = null;
    let dynamicCooldownUntil = 0;
    let allowMirror = true;


    //DONNNNTTT TOUCHHHHH

    // grab left + right hand landmarks for one frame
    function grabHands(landmarksList, handednesses) {
        if (!landmarksList || landmarksList.length === 0) return null;

        let left = null;
        let right = null;

        landmarksList.forEach((landmarks, i) => {
            const side = handednesses?.[i]?.[0]?.categoryName || (i === 0 ? "Left" : "Right");
            const flat = new Array(63);
            for (let p = 0; p < landmarks.length; p++) {
                flat[p * 3]     = landmarks[p].x;
                flat[p * 3 + 1] = landmarks[p].y;
                flat[p * 3 + 2] = landmarks[p].z;
            }
            if (side === "Left" && !left) left = flat;
            else if (!right) right = flat;
        });

        return { left, right };
    }

    // friggin magic, turns hand landmarks into static vector data
    function buildStaticVector(hands) {
        if (!hands) return null;
        const ordered = [hands.left, hands.right].filter(Boolean);
        if (!ordered.length) return null;

        const base = ordered[0];
        const wx = base[0], wy = base[1], wz = base[2];
        const palmScale = Math.hypot(base[27] - wx, base[28] - wy, base[29] - wz) || 1;

        //lowky dont even know
        const raw = [];
        for (let h = 0; h < 2; h++) {
            const hand = ordered[h];
            if (hand) {
                for (let p = 0; p < 63; p += 3) {
                    raw.push(
                        (hand[p] - wx) / palmScale,
                        (hand[p + 1] - wy) / palmScale,
                        (hand[p + 2] - wz) / palmScale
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

    // checks how much the main hand moved between two frames
    function frameMoveDist(a, b) {
        const hA = a.left || a.right;
        const hB = b.left || b.right;
        if (!hA || !hB) return 0;

        const wrist = Math.hypot(hB[0] - hA[0], hB[1] - hA[1], hB[2] - hA[2]);
        const palm  = Math.hypot(hB[27] - hA[27], hB[28] - hA[28], hB[29] - hA[29]);
        return (wrist + palm) * 0.5;
    }

    // trims idle dead space and locks anchor to frame 0 so movement across screen stays intact
    function buildDynamicVector(frames, targetCount = MOTION_FRAMES) {
        if (!frames || frames.length < 5) return null;

        let start = 0;
        let end = frames.length - 1;
        while (start < end - 4 && frameMoveDist(frames[start], frames[start + 1]) < 0.008) start++;
        while (end > start + 4 && frameMoveDist(frames[end - 1], frames[end]) < 0.008) end--;

        const active = frames.slice(start, end + 1);
        if (active.length < 5) return null;

        const first = active[0].left || active[0].right;
        const ox = first[0], oy = first[1], oz = first[2];
        const palmScale = Math.hypot(first[27] - ox, first[28] - oy, first[29] - oz) || 1;

        const flat = [];
        for (let i = 0; i < targetCount; i++) {
            const idx = Math.min(
                Math.round((i / (targetCount - 1)) * (active.length - 1)),
                active.length - 1
            );
            const f = active[idx];

            for (const hand of [f.left, f.right]) {
                if (!hand) {
                    for (let k = 0; k < 63; k++) flat.push(0);
                } else {
                    for (let p = 0; p < 63; p += 3) {
                        flat.push(
                            (hand[p] - ox) / palmScale,
                            (hand[p + 1] - oy) / palmScale,
                            (hand[p + 2] - oz) / palmScale
                        );
                    }
                }
            }
        }

        const length = Math.hypot(...flat) || 1;
        return flat.map((v) => v / length);
    }

    // flips saved 1-hand or 2-hand vectors so left/right both work
    function mirrorVector(vec) {
        if (!vec || vec.length < 126) return vec;

        let twoHand = false;
        for (let offset = 0; offset < vec.length; offset += 126) {
            if (vec.slice(offset + 63, offset + 126).some((v) => v !== 0)) {
                twoHand = true;
                break;
            }
        }

        if (!twoHand) {
            return vec.map((v, i) => ((i % 126) < 63 && i % 3 === 0 && v !== 0 ? -v : v));
        }

        const wx = vec[63], wy = vec[64], wz = vec[65];
        const out = new Array(vec.length);

        for (let offset = 0; offset < vec.length; offset += 126) {
            for (let i = 0; i < 63; i += 3) {
                out[offset + i]     = -(vec[offset + 63 + i]     - wx) || 0;
                out[offset + i + 1] =  (vec[offset + 63 + i + 1] - wy) || 0;
                out[offset + i + 2] =  (vec[offset + 63 + i + 2] - wz) || 0;

                out[offset + 63 + i]     = -(vec[offset + i]     - wx) || 0;
                out[offset + 63 + i + 1] =  (vec[offset + i + 1] - wy) || 0;
                out[offset + 63 + i + 2] =  (vec[offset + i + 2] - wz) || 0;
            }
        }

        const length = Math.hypot(...out) || 1;
        return out.map((v) => (v / length) || 0);
    }

    // math magic, respectfully i choose to not understand ts
    function cosineSimilarity(vecA, vecB) {
        if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
        let dot = 0;
        for (let i = 0; i < vecA.length; i++) dot += vecA[i] * vecB[i];
        return dot;
    }

    // find best match i think (supports single vector or array of recordings)
    function bestMatch(vector, library, threshold, useMirror = allowMirror) {
        let bestLabel = null;
        let bestScore = threshold;

        for (const [label, entry] of Object.entries(library)) {
            if (!entry || !entry.length) continue;
            const templates = Array.isArray(entry[0]) ? entry : [entry];

            for (const saved of templates) {
                let score = cosineSimilarity(vector, saved);
                if (useMirror) {
                    score = Math.max(score, cosineSimilarity(vector, mirrorVector(saved)));
                }
                if (score > bestScore) {
                    bestScore = score;
                    bestLabel = label;
                }
            }
        }
        return bestLabel ? { label: bestLabel, confidence: bestScore } : null;
    }

    // match the signs across fast, medium, and slow windows
    const matchStaticSign = (liveVec, useMirror) =>
        bestMatch(liveVec, STATIC_SIGNS, STATIC_THRESHOLD, useMirror);

    function matchDynamicSign(now, useMirror) {
        if (now < dynamicCooldownUntil || motionBuffer.length < 5) return null;

        let top = null;
        for (const spanMs of [750, 1150, 1550]) {
            const slice = motionBuffer
                .filter((item) => now - item.t <= spanMs)
                .map((item) => item.hands);

            const liveSeq = buildDynamicVector(slice);
            if (!liveSeq) continue;

            const match = bestMatch(liveSeq, DYNAMIC_SIGNS, DYNAMIC_THRESHOLD, useMirror);
            if (match && (!top || match.confidence > top.confidence)) top = match;
        }
        return top;
    }


    //CAMERAAAAA
    //CAMERAAAAA
    //CAMERAAAAA
    //yeahhh idk
    async function initModel() {
        if (recognizer) return;
        statusEl.textContent = "Loading AI model...";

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
        latestHands = null;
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
            dynamicCooldownUntil = performance.now() + 650;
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

        if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            const now = performance.now();
            const results = recognizer.recognizeForVideo(video, now);

            tempRecorderTick(now); // temp delete later

            if (results.landmarks?.length > 0) {
                latestHands = grabHands(results.landmarks, results.handednesses);
                latestPoseVector = buildStaticVector(latestHands);

                if (latestHands) {
                    motionBuffer.push({ t: now, hands: latestHands });
                    while (motionBuffer.length && now - motionBuffer[0].t > MOTION_WINDOW_MS) {
                        motionBuffer.shift();
                    }
                }

                const useMirror    = activeChallenge?.mirror ?? allowMirror;
                const staticMatch  = matchStaticSign(latestPoseVector, useMirror);
                const dynamicMatch = matchDynamicSign(now, useMirror);

                if (dynamicMatch) {
                    motionBuffer.length = 0;
                    dynamicCooldownUntil = now + 650;
                }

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
                latestHands = null;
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

    // temp recorder, delete later
    const tempRec = { mode: null, phase: "idle", phaseEnd: 0, frames: [] };

    window.addEventListener("keydown", (e) => {
        if (e.repeat || ["INPUT", "TEXTAREA"].includes(e.target?.tagName)) return;

        if (e.code === "Digit1" || e.code === "Digit2") {
            tempRec.mode = e.code === "Digit1" ? "static" : "dynamic";
            tempRec.phase = "countdown";
            tempRec.phaseEnd = performance.now() + 2000;
            tempRec.frames = [];
        } else if (e.code === "Escape" && tempRec.phase !== "idle") {
            tempRec.phase = "idle";
            tempRec.mode = null;
            if (promptEl) promptEl.textContent = "Recording cancelled";
        }
    });

    function tempRecorderTick(now) {
        if (tempRec.phase === "idle") return;

        if (tempRec.phase === "countdown") {
            const left = Math.max(0, (tempRec.phaseEnd - now) / 1000);
            if (left > 0) {
                if (promptEl) promptEl.textContent = `${tempRec.mode.toUpperCase()} in ${left.toFixed(1)}s...`;
                return;
            }

            if (tempRec.mode === "static") {
                tempRec.phase = "idle";
                if (!latestPoseVector) {
                    if (promptEl) promptEl.textContent = "No hand seen — press 1 again";
                    return;
                }
                if (promptEl) promptEl.textContent = "STATIC saved! Check console";
                console.log(`"new_static": ${JSON.stringify(latestPoseVector)},`);
                return;
            }

            tempRec.phase = "recording";
            tempRec.phaseEnd = now + 1500;
        }

        if (tempRec.phase === "recording") {
            if (latestHands) tempRec.frames.push(latestHands);

            const remaining = Math.max(0, (tempRec.phaseEnd - now) / 1000);
            const elapsed = (1.5 - remaining).toFixed(1);
            if (promptEl) promptEl.textContent = `REC DYNAMIC: ${elapsed}s / 1.5s`;

            if (remaining <= 0) {
                tempRec.phase = "idle";
                const seq = buildDynamicVector(tempRec.frames);
                if (!seq) {
                    if (promptEl) promptEl.textContent = "Too few frames — press 2 again";
                    return;
                }
                if (promptEl) promptEl.textContent = `DYNAMIC saved (${tempRec.frames.length} frames)! Check console`;
                console.log(`"new_dynamic": ${JSON.stringify(seq)},`);
            }
        }
    }

    return {
        startCamera,
        stopCamera,
        setChallenge,
        mirrorVector,
        setMirror: (enabled) => { allowMirror = Boolean(enabled); }
    };
})();

window.SignManager = SignManager;