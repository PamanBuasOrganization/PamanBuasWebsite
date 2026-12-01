import { SignManager } from "./camera.js";

const HOLD_MS = 3000;
const RING_RADIUS = 26;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS; // ~163.36

export const QUIZ_STAGES = {
    major: {
        title: "Remembering Paman Buas's Lesson",
        steps: [
            {
                phrase: "What is your major?",
                words: [
                    { sign: "what",  label: "WHAT" },
                    { sign: "your",  label: "YOUR" },
                    { sign: "major", label: "MAJOR" }
                ],
                points: 25
            }
        ]
    },
    night_practice: {
        title: "Night Practice with Paman Buas",
        steps: [
            {
                phrase: "Hi, how are you?",
                words: [
                    { sign: "hi",  label: "HI" },
                    { sign: "how", label: "HOW" },
                    { sign: "you", label: "YOU" }
                ],
                points: 15
            },
            {
                phrase: "How is your day?",
                words: [
                    { sign: "how",  label: "HOW" },
                    { sign: "your", label: "YOUR" },
                    { sign: "day",  label: "DAY" }
                ],
                points: 15
            },
            {
                phrase: "Bye bye",
                words: [
                    { sign: "bye", label: "BYE-BYE" }
                ],
                points: 15
            },
            {
                phrase: "What's your name?",
                words: [
                    { sign: "what", label: "WHAT" },
                    { sign: "your", label: "YOUR" },
                    { sign: "name", label: "NAME" }
                ],
                points: 15
            },
            {
                phrase: "Bonus: I love you",
                words: [
                    { sign: "i_love_you", label: "I LOVE YOU 🤟" }
                ],
                points: 15
            }
        ]
    },
    celine_reunion: {
        title: "Signing with Celine",
        steps: [
            {
                phrase: "Hi, how are you?",
                words: [
                    { sign: "hi",  label: "HI" },
                    { sign: "how", label: "HOW" },
                    { sign: "you", label: "YOU" }
                ],
                points: 10
            },
            {
                phrase: "How is your day?",
                words: [
                    { sign: "how",  label: "HOW" },
                    { sign: "your", label: "YOUR" },
                    { sign: "day",  label: "DAY" }
                ],
                points: 10
            },
            {
                phrase: "Bye bye",
                words: [
                    { sign: "bye", label: "BYE-BYE" }
                ],
                points: 10
            },
            {
                phrase: "What's your name?",
                words: [
                    { sign: "what", label: "WHAT" },
                    { sign: "your", label: "YOUR" },
                    { sign: "name", label: "NAME" }
                ],
                points: 10
            }
        ],
        confessionStep: {
            phrase: "♥ 100% Affection Unlocked! Confess to Celine:",
            words: [
                { sign: "i_love_you", label: "I LOVE YOU 🤟" }
            ],
            hint: "Confess your feelings to Celine!",
            points: 0
        }
    }
};

export function getAffection() {
    return window.storyAffection ? window.storyAffection.get() : 0;
}

export function addAffection(delta) {
    if (window.storyAffection) {
        window.storyAffection.change(delta);
    }
}

export function initSignQuiz() {
    const modal       = document.getElementById("sign-quiz-modal");
    const titleEl     = document.getElementById("quiz-title");
    const stepBadge   = document.getElementById("quiz-step-badge");
    const promptEl    = document.getElementById("quiz-prompt");
    const statusEl    = document.getElementById("quiz-status");
    const hintEl      = document.getElementById("quiz-hint");
    const videoEl     = document.getElementById("quiz-video");
    const ringFill    = document.getElementById("quiz-ring-fill");
    const skipBtn     = document.getElementById("quiz-skip-btn");
    const camCheckbox = document.getElementById("opt-cam");

    if (!modal) return;

    let sessionToken = 0;

    const setRing = (progress) => {
        if (ringFill) {
            ringFill.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
        }
    };

    const releaseCamera = () => {
        if (videoEl) videoEl.srcObject = null;
        if (!camCheckbox?.checked) SignManager.stopCamera();
    };

    function closeQuiz() {
        sessionToken++;
        modal.hidden = true;
        setRing(0);
        SignManager.setChallenge(null);
        releaseCamera();
    }

    function waitForWord(wordObj, step, wordIdx, labelText, token) {
        return new Promise((resolve) => {
            if (token !== sessionToken) return resolve(false);

            setRing(0);
            if (stepBadge) stepBadge.textContent = labelText;

            const breakdown = step.words
                .map((w, idx) => (idx === wordIdx ? `[ ${w.label} ]` : w.label))
                .join(" → ");

            if (promptEl) {
                promptEl.innerHTML = `"${step.phrase}"<br><small style="font-size:0.95rem;">${breakdown}</small>`;
            }
            if (hintEl)   hintEl.textContent   = step.hint || `Sign "${wordObj.label}" and hold for 3 seconds`;
            if (statusEl) statusEl.textContent = `Waiting for: ${wordObj.label}`;

            SignManager.setChallenge({
                sign: wordObj.sign,
                holdMs: HOLD_MS,
                onProgress: (p) => {
                    if (token !== sessionToken) return;
                    setRing(p);
                    if (statusEl) {
                        statusEl.textContent = p > 0
                            ? `Hold "${wordObj.label}"... ${Math.ceil((1 - p) * (HOLD_MS / 1000))}s`
                            : `Waiting for: ${wordObj.label}`;
                    }
                },
                onSuccess: () => {
                    if (token !== sessionToken) return resolve(false);
                    setRing(1);
                    if (statusEl) statusEl.textContent = `✓ "${wordObj.label}" matched!`;
                    setTimeout(() => resolve(true), 450);
                }
            });
        });
    }

    async function runSingleStep(step, labelText, token) {
        for (let w = 0; w < step.words.length; w++) {
            const ok = await waitForWord(step.words[w], step, w, labelText, token);
            if (!ok || token !== sessionToken) return false;
        }
        if (step.points) addAffection(step.points);
        return true;
    }

    async function openSignQuiz(stageKey, callbacks = {}) {
        const stage = QUIZ_STAGES[stageKey];
        if (!stage) {
            console.warn(`Unknown quiz stage: ${stageKey}`);
            callbacks.onComplete?.();
            return;
        }

        const token = ++sessionToken;
        setRing(0);
        if (titleEl)  titleEl.textContent  = stage.title;
        if (statusEl) statusEl.textContent = "Starting camera...";
        modal.hidden = false;

        try {
            await SignManager.startCamera({ silentHud: true, mirrorVideo: videoEl });
        } catch {
            if (token === sessionToken && statusEl) {
                statusEl.textContent = "Camera unavailable — press Skip to continue";
            }
            return;
        }

        if (token !== sessionToken) {
            if (modal.hidden) releaseCamera();
            return;
        }

        for (let i = 0; i < stage.steps.length; i++) {
            const ok = await runSingleStep(
                stage.steps[i],
                `Step ${i + 1} of ${stage.steps.length}`,
                token
            );
            if (!ok || token !== sessionToken) return;
        }

        if (stageKey === "celine_reunion") {
            if (getAffection() >= 100 && stage.confessionStep) {
                const confessed = await runSingleStep(
                    stage.confessionStep,
                    "FINAL SIGN",
                    token
                );
                if (!confessed || token !== sessionToken) return;
                closeQuiz();
                callbacks.onConfess?.();
            } else {
                closeQuiz();
                callbacks.onContinue?.();
            }
            return;
        }

        closeQuiz();
        callbacks.onComplete?.();
    }

    skipBtn?.addEventListener("click", closeQuiz);

    window.openSignQuiz = openSignQuiz;
    return { openSignQuiz, closeQuiz, getAffection, addAffection };
}