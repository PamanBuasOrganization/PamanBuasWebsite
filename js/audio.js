const sfxFiles = {
    click:      "audio/click.mp3",
    hover:      "audio/hover.mp3",
    blip:       "audio/blip.mp3",
    start:      "audio/click.mp3",
    crystal:    "audio/crystal_sfx.mp3",
    affection:  "audio/crystal_sfx.mp3",
    beginning:  "audio/beginning.mp3",
    tinitus:    "audio/tinitus.mp3",
    crowd:      "audio/crowd.mp3",
    touch:      "audio/touch.mp3",
    footstep:   "audio/footstep.mp3",
    affectionPlus: "audio/affectionPlus.mp3",
    affectionMinus: "audio/affectionMinus.mp3",

    // character voices, empty = silent
    mc: "",
    celine: "",     // probably paper-writing sounds
    pamanBuas: ""   // asgore sound?
};

// MUSIC HERE
export const bgmTracks = [
    { key: "menu",    title: "Main Theme",  src: "audio/music_1.mp3" },
    { key: "umapyoi", title: "umapyoi",     src: "audio/uma.mp3" },
    { key: "idk",     title: "tuff",        src: "audio/music_2.mp3" },
    { key: "rus",     title: "russian",     src: "audio/kambing.mp3" },
    { key: "mrbeast", title: "paman buas.", src: "audio/mrbeat.mp3" },
];


// volumes are stored in local storage, defaults here
let sfxVolume = parseFloat(localStorage.getItem("sfxVol") ?? "0.8");
let bgmVolume = parseFloat(localStorage.getItem("bgmVol") ?? "0.3");
let currentTrackIndex = 0;
let pendingTrack = null; 
let bgmStopped = false;

// music setup
const bgmPlayer = new Audio();
bgmPlayer.loop = true;
bgmPlayer.volume = bgmVolume;

// each sound gets a small pool of audio objects so rapid repeats can overlapp
const sfxPools = {};
const MAX_POOL_SIZE = 8;


// SFX function
export function playSFX(name, options = {}) {
    const src = sfxFiles[name];
    if (!src || sfxVolume <= 0) return;

    const pool = (sfxPools[name] ??= []);
    let sound = pool.find((el) => el.paused || el.ended);

    if (!sound) {
        if (pool.length < MAX_POOL_SIZE) {
            sound = new Audio(src);
            pool.push(sound);
        } 

        else {
            sound = pool.shift();
            pool.push(sound);
        }
    }

    // sound setup
    sound.pause();
    sound.currentTime = 0;
    sound.volume = sfxVolume;

    // pitch wobble for typewriter
    sound.playbackRate = options.pitchJitter
        ? 1 + (Math.random() * 2 - 1) * options.pitchJitter
        : 1;

    sound.play().catch(() => {});
}

// BGM function
export function playBGM(trackOrKey = currentTrackIndex) {
    bgmStopped = false;

    //friggin thinggy so sleepy its 1.20 am brah
    if (typeof trackOrKey === "string") {
        const found = bgmTracks.findIndex((t) => t.key === trackOrKey);
        if (found !== -1) currentTrackIndex = found;
    } else {
        currentTrackIndex = ((trackOrKey % bgmTracks.length) + bgmTracks.length) % bgmTracks.length;
    }

    const track = bgmTracks[currentTrackIndex];

    if (!bgmPlayer.src.endsWith(track.src)) bgmPlayer.src = track.src;
    bgmPlayer.volume = bgmVolume;

    bgmPlayer.play()
        .then(() => {
            pendingTrack = null;
            if (bgmStopped) {
                bgmPlayer.pause();
                bgmPlayer.currentTime = 0;
            }
        })
        .catch(() => {
            pendingTrack = bgmStopped ? null : currentTrackIndex;
        });

    return track;
}

// stops music and clears any pending autoplay
export function stopBGM() {
    bgmStopped = true;
    pendingTrack = null;
    bgmPlayer.pause();
    bgmPlayer.currentTime = 0;
}




// Change BGM
export const nextBGM = () => playBGM(currentTrackIndex + 1);

// forgot what these does but important
export function onBGMStart(callback) {
    bgmPlayer.addEventListener("playing", callback, { once: true });
}

export function setSFXVolume(percent) {
    sfxVolume = Math.max(0, Math.min(1, percent / 100));
    localStorage.setItem("sfxVol", sfxVolume);
}

export function setBGMVolume(percent) {
    bgmVolume = Math.max(0, Math.min(1, percent / 100));
    bgmPlayer.volume = bgmVolume;
    localStorage.setItem("bgmVol", bgmVolume);
}


// for browser
function unlockAudio() {
    if (pendingTrack !== null) playBGM(pendingTrack);
}
["click", "keydown"].forEach((evt) => document.addEventListener(evt, unlockAudio));

// automatic interactive sounds
const interactiveSelector = "a, button, .acc-trigger, .acc-item, [data-sfx]";
let lastHovered = null;

document.addEventListener("mouseover", (event) => {
    const target = event.target.closest(interactiveSelector);
    if (!target || target === lastHovered || target.hasAttribute("data-no-sfx")) return;
    lastHovered = target;
    playSFX(target.dataset.hoverSfx || "hover");
});

document.addEventListener("mouseout", (event) => {
    if (lastHovered && !lastHovered.contains(event.relatedTarget)) lastHovered = null;
});

document.addEventListener("click", (event) => {
    const target = event.target.closest(interactiveSelector);

    if (!target || target.hasAttribute("data-no-sfx")) return;
    if (event.target.tagName === "INPUT" && target.tagName === "LABEL") return;

    playSFX(target.dataset.sfx || "click");
});

// Option menu control
export function bindOptionsControls() {
    const sfxSlider = document.getElementById("sfx-slider");
    const sfxValue  = document.getElementById("sfx-value");
    const bgmSlider = document.getElementById("bgm-slider");
    const bgmValue  = document.getElementById("bgm-value");
    const bgmSwitch = document.getElementById("bgm-switch");

    //sfx
    if (sfxSlider && sfxValue) {
        sfxSlider.value = Math.round(sfxVolume * 100);
        sfxValue.textContent = `${sfxSlider.value}%`;

        sfxSlider.addEventListener("input", () => {
            sfxValue.textContent = `${sfxSlider.value}%`;
            setSFXVolume(sfxSlider.value);
        });
        sfxSlider.addEventListener("change", () => playSFX("click"));
    }

    //bgm
    if (bgmSlider && bgmValue) {
        bgmSlider.value = Math.round(bgmVolume * 100);
        bgmValue.textContent = `${bgmSlider.value}%`;

        bgmSlider.addEventListener("input", () => {
            bgmValue.textContent = `${bgmSlider.value}%`;
            setBGMVolume(bgmSlider.value);
        });
    }

    //switch music
    if (bgmSwitch) {
        bgmSwitch.addEventListener("click", () => {
            bgmSwitch.textContent = `Track: ${nextBGM().title}`;
        });
    }
}

