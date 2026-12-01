const sfxFiles = {
    mlg:        "audio/mlg.mp3",
    bell:       "audio/bell.mp3",
    cloth1:       "audio/cloth.mp3",
    alarm:      "audio/alarm.mp3",
    door:       "audio/door.mp3",
    blip:       "audio/blip1.mp3",
    room:       "audio/room.mp3", 
    click:      "audio/click.mp3",
    hover:      "audio/hover.mp3",
    start:      "audio/click.mp3",
    crowd:      "audio/crowd.mp3",
    touch:      "audio/touch.mp3",
    outside:    "audio/outside.mp3",
    tinitus:    "audio/tinitus.mp3",
    footstep:   "audio/footstep.mp3",
    beginning:  "audio/beginning.mp3",
    crystal:    "audio/crystal_sfx.mp3",
    affection:  "audio/crystal_sfx.mp3",
    affectionPlus: "audio/affectionPlus.mp3",
    affectionMinus: "audio/affectionMinus.mp3",

    // character voices, empty = silent
    mc: "audio/blip1.mp3",
    far: "audio/blipFar.mp3",
    celine: "",     // probably paper-writing sounds
    pamanBuas: "audio/blip2.mp3"   // asgore sound?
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
    if (sound._fadeRaf) {
        cancelAnimationFrame(sound._fadeRaf);
        sound._fadeRaf = null;
    }
    sound.pause();
    sound.currentTime = 0;
    sound.volume = sfxVolume;
    sound.loop = Boolean(options.loop);

    // pitch wobble for typewriter
    sound.playbackRate = options.pitchJitter
        ? 1 + (Math.random() * 2 - 1) * options.pitchJitter
        : 1;

    trackSfx(name, sound);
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

//to stop sfx and loop sfx
const activeSfx = new Map();

function trackSfx(name, audio) {
    if (!activeSfx.has(name)) activeSfx.set(name, new Set());
    activeSfx.get(name).add(audio);

    audio.addEventListener("ended", () => activeSfx.get(name)?.delete(audio), { once: true });
}

//Looptyloop
export function loopSFX(name, options = {}) {
    const existing = activeSfx.get(name);
    if (existing && [...existing].some((audio) => audio.loop && !audio.paused)) 
        return;

    playSFX(name, { ...options, loop: true });
}

//Fade out audio
function fadeOutAudio(audio, durationMs) {
    //cancel animation wkwkwkw
    if (audio._fadeRaf) cancelAnimationFrame(audio._fadeRaf);

    //stop loop 
    if (durationMs <= 0 || audio.paused) {
        audio.loop = false;
        audio.pause();
        audio.currentTime = 0;
        return;
    }

    const startVol = audio.volume;
    const startTime = performance.now();

    //math brainstormed with ai and implemented here
    const step = (now) => {
        const progress = Math.min(1, (now - startTime) / durationMs);

        //decrements volume
        audio.volume = Math.max(0, startVol * (1 - progress));

        
        if (progress < 1 && !audio.paused) {
            audio._fadeRaf = requestAnimationFrame(step);
        } else {
            audio.loop = false;
            audio.pause();
            audio.currentTime = 0;
            audio._fadeRaf = null;
        }
    };

    audio._fadeRaf = requestAnimationFrame(step);
}

export function stopSFX(name, durationMs = 800) {
    const groups = name ? [activeSfx.get(name)] : activeSfx.values();

    for (const group of groups) {

        //select only selected
        if (!group) continue;

        group.forEach((audio) => fadeOutAudio(audio, durationMs));
        group.clear();
    }
}
