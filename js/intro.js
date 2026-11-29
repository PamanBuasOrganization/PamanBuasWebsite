//Website intro
//Website intro
//Website intro


import { onBGMStart, playBGM } from "./audio.js";

// timings (ms)
const INTRO_MS      = 4400;           
const TEXT_MS       = 2500;                // how long the text stays
const BLACK_FADE_MS = 1500;                 // black fade out
const ROLL_MS       = INTRO_MS - TEXT_MS;  // animation rule
const BACKUP_MS     = 2000;                // backup

//intro function
export function initIntro() {
    const startScreen = document.getElementById("start-screen");
    const introScreen = document.getElementById("intro-screen");
    const disc = document.querySelector(".main-menu-disc");

    // fail case
    if (!startScreen || !introScreen || !disc) {
        console.error("intro can't find:", { startScreen, introScreen, disc });
        startScreen?.remove();
        introScreen?.remove();
        return;
    }

    let started = false;

    function startSite() {
        if (started) return;
        started = true;

        // first black screen fades away
        startScreen.classList.add("hide");
        setTimeout(() => startScreen.remove(), 700);

        // set disc to the left
        const distance = window.innerWidth + 150;
        const spinDeg = (distance / (disc.offsetWidth / 2)) * (180 / Math.PI);
        disc.style.transition = "none";
        disc.style.transform = `translateX(${distance}px) rotate(${spinDeg}deg)`;

        // the timeline starts when the music actually starts 
        let timelineStarted = false;
        function runTimeline() {
            if (timelineStarted) return;
            timelineStarted = true;

            setTimeout(() => {
                introScreen.style.transition = `opacity ${BLACK_FADE_MS}ms ease`;
                introScreen.style.opacity = "0";
                introScreen.style.pointerEvents = "none";

                disc.style.transition = `transform ${ROLL_MS}ms ease-out`;
                disc.style.transform = "";
            }, TEXT_MS);

            setTimeout(() => {
                disc.style.transition = ""; // hand the disc back to the CSS (options/about animations)
                introScreen.remove();
                window.dispatchEvent(new Event("resize"));
            }, INTRO_MS + 100);
        }

        setTimeout(runTimeline, BACKUP_MS);
        onBGMStart(runTimeline);
        playBGM(0);
    }

    startScreen.addEventListener("click", startSite);
    document.addEventListener("keydown", startSite);
}