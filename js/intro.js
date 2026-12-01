//website intro
//website intro
//website intro

import { playBGM, onBGMStart } from "./audio.js";

// handles the opening black screens and disc roll in animation
export function initIntro() {
    const startScreen = document.getElementById("start-screen");
    const introScreen = document.getElementById("intro-screen");
    const disc = document.querySelector(".main-menu-disc");

    function isMainMenuHash() {
        const hash = window.location.hash;
        return !hash || hash === "#" || hash === "#main";
    }

    // skip intro if opening on story or another menu
    if (!startScreen || !introScreen || !disc || !isMainMenuHash()) {
        startScreen?.remove();
        introScreen?.remove();
        return;
    }

    
// timings (ms)
const INTRO_MS      = 4400;           
const TEXT_MS       = 2500;                // how long the text stays
const BLACK_FADE_MS = 1500;                 // black fade out
const ROLL_MS       = INTRO_MS - TEXT_MS;  // rollanimation 
const SKIP_DELAY_MS = 1000;

const ROLL_EASING = "cubic-bezier(0.35, 0, 0.35, 1)";

    let stage = "start";
    let canSkip = false;
    let timelineStarted = false;
    const timers = [];

    function later(fn, ms) {
        const id = setTimeout(fn, ms);
        timers.push(id);
        return id;
    }

    function clearTimers() {
        while (timers.length) {
            clearTimeout(timers.pop());
        }
    }

    // cleans up screens timers and listeners when intro ends
    function finishIntro(instant = false) {
        if (stage === "done") return;
        stage = "done";
        canSkip = false;

        clearTimers();
        document.removeEventListener("click", handleInput);
        document.removeEventListener("keydown", handleInput);
        window.removeEventListener("hashchange", handleHashChange);

        startScreen.remove();
        introScreen.remove();

        if (instant) {
            disc.style.transition = "none";
            disc.style.transform = "";
            void disc.offsetWidth;
        }

        disc.style.transition = "";
        window.dispatchEvent(new Event("resize"));
    }

    function revealDisc() {
        if (stage === "rolling" || stage === "done") return;
        stage = "rolling";
        canSkip = false;
        clearTimers();

        introScreen.style.transition = `opacity ${BLACK_FADE_MS}ms ease`;
        introScreen.style.opacity = "0";
        introScreen.style.pointerEvents = "none";

        disc.style.transition = `transform ${ROLL_MS}ms ${ROLL_EASING}`;
        disc.style.transform = "";

        later(() => {
            if (stage === "rolling") canSkip = true;
        }, SKIP_DELAY_MS);

        later(() => finishIntro(false), ROLL_MS + 100);
    }


    // starts music fades first screen and rolls the disc in
    function startSite() {
        if (stage !== "start" || !isMainMenuHash()) return;
        stage = "intro";
        canSkip = false;

        // wait 1s before letting clicks skip so accidental double clicks dont skip
        later(() => {
            if (stage === "intro") canSkip = true;
        }, SKIP_DELAY_MS);

        startScreen.classList.add("hide");
        later(() => startScreen.remove(), 700);

        // park the disc offscreen right and calculate spin angle from distance
        const distance = window.innerWidth + 150;
        const spin = (distance / (disc.offsetWidth / 2)) * (180 / Math.PI);
        disc.style.transition = "none";
        disc.style.transform = `translateX(${distance}px) rotate(${spin}deg)`;

        function runTimeline() {
            if (timelineStarted || stage !== "intro") return;
            timelineStarted = true;

            later(revealDisc, TEXT_MS);
        }

        // backup timer in case music takes too long to load
        later(runTimeline, 2000);
        onBGMStart(runTimeline);
        playBGM(0);
    }

    function handleInput(event) {
        if (stage === "done") return;
        if (event.type === "keydown" && event.target.matches("input, textarea")) return;

        if (stage === "start") {
            startSite();
        } else if (stage === "intro" && canSkip) {
            revealDisc();
        } else if (stage === "rolling" && canSkip) {
            finishIntro(true);
        }
    }

    function handleHashChange() {
        if (!isMainMenuHash()) {
            finishIntro(true);
        }
    }

    document.addEventListener("click", handleInput);
    document.addEventListener("keydown", handleInput);
    window.addEventListener("hashchange", handleHashChange);
}