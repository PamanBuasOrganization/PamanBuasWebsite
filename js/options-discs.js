// wiring the disc


import { bgmTracks, playBGM, playSFX } from "./audio.js";

const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
const ANGLE_SPAN = MAX_ANGLE - MIN_ANGLE; // 270deg sweep matching stroke-dasharray="75 100"

function pointerAngleDeg(el, clientX, clientY) {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let deg = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90;
    if (deg > 180) deg -= 360;
    return deg;
}

function setupVolumeDisc(discId) {
    const disc = document.getElementById(discId);
    if (!disc) return;

    const slider = document.getElementById(disc.dataset.target);
    const platter = disc.querySelector(".rotary-platter");
    const tickWrap = disc.querySelector(".rotary-tick-wrap");
    const trackFill = disc.querySelector(".disc-track-fill");

    function applyValue(rawVal, emitInput = false) {
        const val = Math.max(0, Math.min(100, Math.round(rawVal)));
        const angle = MIN_ANGLE + (val / 100) * ANGLE_SPAN;

        disc.style.setProperty("--v", val);
        disc.setAttribute("aria-valuenow", val);
        if (platter) platter.style.transform = `rotate(${angle}deg)`;
        if (tickWrap) tickWrap.style.transform = `rotate(${angle}deg)`;
        if (trackFill) trackFill.setAttribute("stroke-dasharray", `${(val / 100) * 75} 100`);

        if (slider && Number(slider.value) !== val) {
            slider.value = val;
            if (emitInput) slider.dispatchEvent(new Event("input", { bubbles: true }));
        }
    }

    // Sync initial visual state with the saved volume loaded by bindOptionsControls()
    applyValue(slider ? Number(slider.value) : 100, false);

    function updateFromPointer(event) {
        const rawDeg = pointerAngleDeg(disc, event.clientX, event.clientY);
        const clampedDeg = Math.max(MIN_ANGLE, Math.min(MAX_ANGLE, rawDeg));
        const val = ((clampedDeg - MIN_ANGLE) / ANGLE_SPAN) * 100;
        applyValue(val, true);
    }

    let dragging = false;

    disc.addEventListener("pointerdown", (event) => {
        dragging = true;
        disc.setPointerCapture(event.pointerId);
        updateFromPointer(event);
    });

    disc.addEventListener("pointermove", (event) => {
        if (dragging) updateFromPointer(event);
    });

    const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        slider?.dispatchEvent(new Event("change", { bubbles: true }));
    };

    disc.addEventListener("pointerup", endDrag);
    disc.addEventListener("pointercancel", endDrag);

    disc.addEventListener("keydown", (event) => {
        const current = slider ? Number(slider.value) : 100;
        if (event.key === "ArrowRight" || event.key === "ArrowUp") {
            event.preventDefault();
            applyValue(current + 5, true);
            slider?.dispatchEvent(new Event("change", { bubbles: true }));
        } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
            event.preventDefault();
            applyValue(current - 5, true);
            slider?.dispatchEvent(new Event("change", { bubbles: true }));
        }
    });
}

function setupTrackDisc() {
    const disc = document.getElementById("track-rotary");
    if (!disc || bgmTracks.length === 0) return;

    const platter = disc.querySelector(".rotary-platter");
    const markersWrap = document.getElementById("track-markers");
    const hubName = document.getElementById("track-hub-name");

    const stepDeg = 360 / bgmTracks.length;
    let currentIndex = 0;
    let currentAngle = 0;

    // Place one glowing marker dot around the vinyl rim per track
    if (markersWrap) {
        markersWrap.innerHTML = "";
        bgmTracks.forEach((_, i) => {
            const dot = document.createElement("div");
            dot.className = "track-marker-dot";
            dot.style.transform = `rotate(${i * stepDeg}deg)`;
            markersWrap.appendChild(dot);
        });
    }

    if (hubName) hubName.textContent = bgmTracks[0].title;

    function setTrackByIndex(index, shouldPlay = true) {
        const normalized = ((index % bgmTracks.length) + bgmTracks.length) % bgmTracks.length;
        if (normalized === currentIndex && shouldPlay) return;

        currentIndex = normalized;
        const track = shouldPlay ? playBGM(currentIndex) : bgmTracks[currentIndex];
        if (hubName) hubName.textContent = track.title;
        if (shouldPlay) playSFX("blip");
    }

    function renderPlatter(angle, smooth = false) {
        if (!platter) return;
        platter.style.transition = smooth ? "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)" : "none";
        platter.style.transform = `rotate(${angle}deg)`;
    }

    let dragging = false;
    let moved = false;
    let startPointerAngle = 0;
    let startDiscAngle = 0;

    disc.addEventListener("pointerdown", (event) => {
        dragging = true;
        moved = false;
        disc.setPointerCapture(event.pointerId);
        startPointerAngle = pointerAngleDeg(disc, event.clientX, event.clientY);
        startDiscAngle = currentAngle;
    });

    disc.addEventListener("pointermove", (event) => {
        if (!dragging) return;
        let delta = pointerAngleDeg(disc, event.clientX, event.clientY) - startPointerAngle;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        if (Math.abs(delta) > 4) moved = true;

        currentAngle = startDiscAngle + delta;
        renderPlatter(currentAngle, false);

        const hoveredIndex = Math.round(-currentAngle / stepDeg);
        setTrackByIndex(hoveredIndex, true);
    });

    const endSpin = () => {
        if (!dragging) return;
        dragging = false;

        // Clicking without dragging advances to the next track
        if (!moved) {
            setTrackByIndex(currentIndex + 1, true);
            currentAngle -= stepDeg;
        } else {
            currentAngle = Math.round(currentAngle / stepDeg) * stepDeg;
        }
        renderPlatter(currentAngle, true);
    };

    disc.addEventListener("pointerup", endSpin);
    disc.addEventListener("pointercancel", endSpin);

    disc.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowUp") {
            event.preventDefault();
            currentAngle -= stepDeg;
            setTrackByIndex(currentIndex + 1, true);
            renderPlatter(currentAngle, true);
        } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
            event.preventDefault();
            currentAngle += stepDeg;
            setTrackByIndex(currentIndex - 1, true);
            renderPlatter(currentAngle, true);
        }
    });
}

export function initOptionsDiscs() {
    setupVolumeDisc("sfx-rotary");
    setupVolumeDisc("bgm-rotary");
    setupTrackDisc();
}