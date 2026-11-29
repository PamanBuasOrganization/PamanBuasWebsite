import { dialogues } from "./story-data.js";
import { SignManager } from "./camera.js";
import { startScene } from "./story.js";
import { playSFX } from "./audio.js";

//timing
const HOLD_MS          = 3000; // how long the thumbsup must be held
const FADE_TO_BLACK_MS = 2500;
const ACT_HOLD_MS      = 1500; // time spent fully black with the  text
const FADE_TO_STORY_MS = 2500;
const ACT_SFX          = "tinitus"; // extra sound at the very start

// progress ring dont touch
const RING_RADIUS = 26;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS; // ≈ 163.36

const waitMs = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// opacity thing, i forgot
function fade(el, opacity, ms, delay = 0) {
    el.style.transition = `opacity ${ms}ms ease ${delay}ms`;
    el.style.opacity = opacity;
}

//main function
export function initStartSequence() {
    
    const mainScreen      = document.getElementById("main");
    const modal           = document.getElementById("thumbsup-modal");
    const modalVideo      = document.getElementById("thumbsup-video");
    const modalStatus     = document.getElementById("thumbsup-status");
    const ringFill        = document.getElementById("thumbsup-ring-fill");
    const blackFade       = document.getElementById("black-fade-overlay");
    const actTitle        = document.getElementById("act-title");
    const cameraCheckbox  = document.getElementById("opt-cam");

    const setRing = (progress) => {
        ringFill.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
    };

    // stops the camera unless the player turned it on from the accessibility menu
    const releaseCamera = () => {
        modalVideo.srcObject = null;
        if (!cameraCheckbox?.checked) SignManager.stopCamera();
    };

    let startAttempt = 0;        // bumped on every open orcancel so late camera dont start the story by accident
    let sequenceRunning = false; // stops a second start in the middle of the fade just incase

    function closeCameraCheck() {
        startAttempt++;
        modal.hidden = true;
        setRing(0);
        SignManager.setChallenge(null);
        releaseCamera();
    }

    async function openCameraCheck(targetScene) {
        const attempt = ++startAttempt;

        setRing(0);
        modalStatus.textContent = "Starting camera...";
        modal.hidden = false;

        try {
            await SignManager.startCamera({ silentHud: true, mirrorVideo: modalVideo });
        } catch {
            if (attempt === startAttempt) modalStatus.textContent = "no camera access :(";
            return;
        }

        // closed, or clicked again while the camera was still loading
        if (attempt !== startAttempt) {
            if (modal.hidden) releaseCamera();
            return;
        }

        modalStatus.textContent = "Show a thumbs up!"; //TEXT

        //using the challenge function
        SignManager.setChallenge({
            sign: "Thumb_Up",
            holdMs: HOLD_MS,
            onProgress: (p) => {
                setRing(p);
                modalStatus.textContent = p > 0
                    ? `Keep holding... ${Math.ceil((1 - p) * HOLD_MS / 1000)}s`
                    : "Show a thumbs up!";
            },
            onSuccess: () => {
                startAttempt++;
                playStartSequence(targetScene);
            }
        });
    }

    async function playStartSequence(targetScene) {
        if (sequenceRunning) return;
        sequenceRunning = true;

        modal.hidden = true;
        releaseCamera();
        if (ACT_SFX) playSFX(ACT_SFX);

        // fade to black and show text
        blackFade.style.pointerEvents = "auto";
        mainScreen.classList.add("zoom-fade-out");
        fade(blackFade, 1, FADE_TO_BLACK_MS);
        fade(actTitle, 1, FADE_TO_BLACK_MS * 0.6, FADE_TO_BLACK_MS * 0.4);
        await waitMs(FADE_TO_BLACK_MS + ACT_HOLD_MS);

        // start the story underneath the black screen
        startScene(targetScene);

        // fade back in
        mainScreen.classList.remove("zoom-fade-out");
        blackFade.style.pointerEvents = "none";
        fade(actTitle, 0, FADE_TO_STORY_MS * 0.5);
        fade(blackFade, 0, FADE_TO_STORY_MS);
        await waitMs(FADE_TO_STORY_MS);

        sequenceRunning = false;
    }

    document.getElementById("thumbsup-close")?.addEventListener("click", closeCameraCheck);

    // one listener for every Start button (the disc wedges are created later, so listen on document) 
    document.addEventListener("click", (event) => {
        const trigger = event.target.closest("[data-dialogue]");
        if (!trigger) return;

        event.preventDefault();
        if (sequenceRunning) return;

        const targetScene = dialogues[trigger.dataset.dialogue] ? trigger.dataset.dialogue : "story";
        openCameraCheck(targetScene);
    });
}