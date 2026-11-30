import { SignManager } from "./camera.js";
import { playSFX } from "./audio.js";

const HOLD_MS = 3000;
const RING_RADIUS = 26;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS; // ~163.36

// Sign keys must match keys recorded in STATIC_SIGNS or DYNAMIC_SIGNS 
export const QUIZ_STAGES = {
    major: {
        title: "Remembering Paman Buas's Lesson",
        steps: [
            {
                sign: "what_is_your_major",
                prompt: 'Sign: "What is your major?"',
                hint: "Hold the sign steady for 3 seconds",
                points: 25
            }
        ]
    },
    night_practice: {
        title: "Night Practice with Paman Buas",
        steps: [
            { sign: "hi_how_are_you", prompt: '1/5 — Sign: "Hi, how are you?"', points: 15 },
            { sign: "how_is_your_day", prompt: '2/5 — Sign: "How is your day?"', points: 15 },
            { sign: "bye_bye",         prompt: '3/5 — Sign: "Bye bye"', points: 15 },
            { sign: "whats_your_name", prompt: '4/5 — Sign: "What\'s your name?"', points: 15 },
            { sign: "i_love_you",      prompt: 'Bonus 5/5 — Sign: "I love you"', points: 15 }
        ]
    },
    celine_reunion: {
        title: "Signing with Celine",
        steps: [
            { sign: "hi_how_are_you", prompt: '1/4 — Sign: "Hi, how are you?"', points: 10 },
            { sign: "how_is_your_day", prompt: '2/4 — Sign: "How is your day?"', points: 10 },
            { sign: "bye_bye",         prompt: '3/4 — Sign: "Bye bye"', points: 10 },
            { sign: "whats_your_name", prompt: '4/4 — Sign: "What\'s your name?"', points: 10 }
        ],
        confessionStep: {
            sign: "i_love_you",
            prompt: '♥ 100% Affection Unlocked! Sign: "I love you"',
            hint: "Confess your feelings to Celine!",
            points: 0
        }
    }
};

// Affection state (persists across scenes)
let affection = 0;

export function getAffection() {
    return typeof window.getStoryAffection === "function"
        ? window.getStoryAffection()
        : affection;
}

export function addAffection(delta) {
    if (typeof window.addStoryAffection === "function") {
        window.addStoryAffection(delta);
        affection = window.getStoryAffection();
        return;
    }
    // fallback if called outside story
    affection = Math.max(0, Math.min(100, affection + delta));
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

    function runSingleStep(step, labelText, token) {
        return new Promise((resolve) => {
            if (token !== sessionToken) return resolve(false);

            setRing(0);
            if (stepBadge) stepBadge.textContent = labelText;
            if (promptEl)  promptEl.textContent  = step.prompt;
            if (hintEl)    hintEl.textContent    = step.hint || "Hold your hand sign for 3 seconds";
            if (statusEl)  statusEl.textContent  = "Waiting for sign...";

            SignManager.setChallenge({
                sign: step.sign,
                holdMs: HOLD_MS,
                onProgress: (p) => {
                    if (token !== sessionToken) return;
                    setRing(p);
                    if (statusEl) {
                        statusEl.textContent = p > 0
                            ? `Hold steady... ${Math.ceil((1 - p) * (HOLD_MS / 1000))}s`
                            : "Waiting for sign...";
                    }
                },
                onSuccess: () => {
                    if (token !== sessionToken) return resolve(false);
                    setRing(1);
                    if (statusEl) statusEl.textContent = "Nice! Correct sign!";
                    if (step.points) addAffection(step.points);
                    setTimeout(() => resolve(true), 650);
                }
            });
        });
    }

    /**
     * Opens the ASL Quiz popup for a given stage.
     * @param {"major" | "night_practice" | "celine_reunion"} stageKey
     * @param {{ onComplete?: Function, onConfess?: Function, onContinue?: Function }} callbacks
     */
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

        // Run main steps sequentially
        for (let i = 0; i < stage.steps.length; i++) {
            const ok = await runSingleStep(
                stage.steps[i],
                `Step ${i + 1} of ${stage.steps.length}`,
                token
            );
            if (!ok || token !== sessionToken) return;
        }

        // Special branching for Celine reunion (Stage 3)
        if (stageKey === "celine_reunion") {
            if (affection >= 100 && stage.confessionStep) {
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

    skipBtn?.addEventListener("click", () => {
        closeQuiz();
    });

    // Expose globally so story.js / story-data.js can call it easily
    window.openSignQuiz = openSignQuiz;
    return { openSignQuiz, closeQuiz, getAffection, addAffection };
}