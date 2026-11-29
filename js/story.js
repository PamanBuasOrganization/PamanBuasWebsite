import { dialogues } from "./story-data.js";
import { playSFX } from "./audio.js";
import { SignManager } from "./camera.js";

// constant saved state
const simState = {
    playerName: "",
    affection: 0,
    somethingUnlocked: false
};

// elements
const stageEl         = document.querySelector(".story-background");
const stageSprite     = document.getElementById("story-sprite");
const vnOverlay       = document.getElementById("story");
const vnName          = document.getElementById("vn-name");
const vnText          = document.getElementById("vn-text");
const vnChoices       = document.getElementById("vn-choices");
const vnNextIndicator = document.querySelector(".vn-next-indicator");

// playback state
let activeSceneKey = "story";
let currentLine = 0;
let hasActiveChoices = false;

const displayName = () => simState.playerName || "Player";
const fillName = (str) => (str || "").replaceAll("{name}", displayName());

// PAPER
const paperEl      = document.getElementById("paper");
const paperTitleEl = document.getElementById("paper-title"); // delete this?
const paperBodyEl  = document.getElementById("paper-body");
const paperCloseEl = document.getElementById("paper-close");

function hidePaper() {
    if (!paperEl || paperEl.hidden) return;
    paperEl.classList.add("closing");
    setTimeout(() => {
        paperEl.hidden = true;
        paperEl.classList.remove("closing");
    }, 200);
}

// Paper data
function updatePaper(paperData) {
    if (!paperEl || paperData === "keep") return;
    if (!paperData) {
        hidePaper();
        return;
    }

    if (paperTitleEl) paperTitleEl.textContent = fillName(paperData.title);
    paperBodyEl.innerHTML = fillName(paperData.html);
    paperEl.classList.remove("closing");
    paperEl.hidden = false;

    const nameInput = document.getElementById("player-name-input");
    if (nameInput) nameInput.value = simState.playerName;

    // restart da animation
    paperEl.style.animation = "none";
    void paperEl.offsetWidth;
    paperEl.style.animation = "";
}

// typing the name on the card set player name
paperBodyEl?.addEventListener("input", (event) => {
    if (event.target.id === "player-name-input") {
        simState.playerName = event.target.value.trim();
    }
});

paperCloseEl?.addEventListener("click", (event) => {
    event.stopPropagation();
    hidePaper();
});

// AFFECTION METER
const affectionHud       = document.getElementById("affection-hud");
const affectionFill      = document.getElementById("affection-fill");
const affectionScoreText = document.getElementById("affection-score-text");
const affectionDelta     = document.getElementById("affection-delta");
let affectionTimers = [];

function changeAffection(amount) {
    const prevScore = simState.affection;
    const nextScore = Math.max(0, Math.min(100, prevScore + amount));
    simState.affection = nextScore;

    if (!affectionHud || !affectionFill || !affectionScoreText) return;

    affectionTimers.forEach(clearTimeout);
    affectionTimers = [];

    // show the old value for a sec
    affectionHud.classList.remove("visible", "shaking");
    affectionFill.style.transition = "none";
    affectionFill.style.width = `${prevScore}%`;
    affectionScoreText.firstChild.textContent = `${prevScore}% `;
    if (affectionDelta) affectionDelta.textContent = "";

    // yeah i dont remember
    affectionHud.hidden = false;
    void affectionHud.offsetWidth; 
    affectionHud.classList.add("visible");

    // shake, sfx
    const animateTimer = setTimeout(() => {
        affectionFill.style.transition = "";
        affectionFill.style.width = `${nextScore}%`;

        const sign = amount >= 0 ? `+${amount}` : `${amount}`;
        affectionScoreText.firstChild.textContent = `${nextScore}% `;
        if (affectionDelta) affectionDelta.textContent = `(${sign})`;

        affectionHud.classList.remove("shaking");
        void affectionHud.offsetWidth;
        affectionHud.classList.add("shaking");

        playSFX("affection");
    }, 800);

    const fadeOutTimer = setTimeout(() => {
        affectionHud.classList.remove("visible", "shaking");
    }, 1550);

    const hideTimer = setTimeout(() => {
        affectionHud.hidden = true;
    }, 1950);

    affectionTimers.push(animateTimer, fadeOutTimer, hideTimer);
}

// TYPEWRITER 
let typingTimer = null;
let isTyping = false;
let fullCurrentText = "";
let pendingChoices = null;

function stopTyping() {
    clearTimeout(typingTimer);
    typingTimer = null;
    isTyping = false;
}

function finishTyping() {
    stopTyping();
    vnText.textContent = fullCurrentText;
    renderChoices(pendingChoices);
}


// main typewriter function
function typeDialogue(text, { speed = 35, voice = "mc", choices = null } = {}) {
    stopTyping();
    fullCurrentText = text;
    pendingChoices = choices;
    vnText.textContent = "";
    vnChoices.innerHTML = "";
    hasActiveChoices = false;
    if (vnNextIndicator) vnNextIndicator.style.display = "none";

    // outside the story (or empty text): show everything at once
    if (window.location.hash !== "#story" || !text) {
        finishTyping();
        return;
    }

    isTyping = true;
    let charIndex = 0;

    function typeNextChar() {
        if (!isTyping) return;

        const char = fullCurrentText[charIndex];
        vnText.textContent += char;
        charIndex++;

        // little pitch wobble
        if (voice && char.trim() !== "") playSFX(voice, { pitchJitter: 0.08 });

        if (charIndex >= fullCurrentText.length) {
            finishTyping();
            return;
        }

        // pause on punctuations
        let delay = speed;
        if (char === "." || char === "!" || char === "?") delay = speed * 15;
        else if (char === ",") delay = speed * 10;

        typingTimer = setTimeout(typeNextChar, delay);
    }

    typeNextChar();
}


// CHOICES
function followTarget(target) {
    if (typeof target.action === "function") target.action();

    if (target.nextScene) {
        loadScene(target.nextScene);
    } else if (target.nextScreen) {
        vnChoices.innerHTML = "";
        hasActiveChoices = false;
        window.location.hash = target.nextScreen;
    } else {
        hasActiveChoices = false;
        advanceDialogue();
    }
}

// render choice function 
function renderChoices(choices) {
    vnChoices.innerHTML = "";

    if (!choices || choices.length === 0) {
        hasActiveChoices = false;
        if (vnNextIndicator) vnNextIndicator.style.display = "";
        return;
    }

    hasActiveChoices = true;
    if (vnNextIndicator) vnNextIndicator.style.display = "none";

    choices.forEach((choice) => {
        const minReq = choice.minAffection ?? -Infinity;
        const maxReq = choice.maxAffection ?? Infinity;
        const isLocked = simState.affection < minReq || simState.affection > maxReq;

        if (isLocked && choice.hideWhenLocked) return;

        const labelText = fillName(choice.label);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "vn-choice-btn";

        // locked choices, not used kyknya anjay
        if (isLocked) {
            btn.classList.add("locked");
            btn.disabled = true;
            btn.setAttribute("data-no-sfx", "");
            btn.textContent = `[Requires ${choice.minAffection}% Affection] ${labelText}`;
            vnChoices.appendChild(btn);
            return;
        }

        btn.textContent = labelText;
        btn.addEventListener("click", (event) => {
            event.stopPropagation();
            if (typeof choice.affection === "number") changeAffection(choice.affection);
            followTarget(choice);
        });
        vnChoices.appendChild(btn);
    });
}

// Scene playback
function loadScene(sceneKey) {
    activeSceneKey = dialogues[sceneKey] ? sceneKey : "story";
    currentLine = 0;
    showLine(0);
}

function showLine(index) {
    const line = dialogues[activeSceneKey].lines[index];

    vnName.textContent = fillName(line.name);

    if (line.sprite && stageSprite) stageSprite.src = line.sprite;
    stageEl?.style.setProperty("--sprite-height", line.size || "85vh");
    if (line.bg && stageEl) stageEl.style.setProperty("--scene-bg", `url('${line.bg}')`);

    if (typeof line.affection === "number") changeAffection(line.affection);

    updatePaper(line.paper);

    typeDialogue(fillName(line.text), {
        speed: line.speed,
        voice: line.voice,
        choices: line.choices
    });

    // lines may ask the player to make a sign before continuing
    if (line.signChallenge) {
        const challenge = line.signChallenge;
        SignManager.setChallenge({
            sign: challenge.sign,
            prompt: challenge.prompt,
            holdMs: challenge.holdMs || 1000,
            onSuccess: () => followTarget(challenge)
        });
    } else {
        SignManager.setChallenge(null);
    }
}

function advanceDialogue() {
    if (isTyping) {
        finishTyping();
        return;
    }
    if (hasActiveChoices) return;

    const scene = dialogues[activeSceneKey];
    const currentObj = scene.lines[currentLine];

    // a line can jump straight to another scene
    if (currentObj?.nextScene) {
        loadScene(currentObj.nextScene);
        return;
    }

    currentLine++;

    if (currentLine < scene.lines.length) {
        showLine(currentLine);
    } else if (scene.nextScene) {
        loadScene(scene.nextScene);
    } else {
        window.location.hash = scene.nextScreen || "#main";
    }
}

// Jumps into a scene and opens the story screen
export function startScene(sceneKey) {
    activeSceneKey = sceneKey;
    currentLine = 0;
    window.location.hash = "#story";
    showLine(0);
}


// INPUT
export function initStory() {
    loadScene("story"); // preload the first line, show instantly while not on #story)

    // click anywhere on the story to advance, orwhen finish typing)
    vnOverlay.addEventListener("click", (event) => {
        if (event.target.closest(".vn-skip, .paper-card")) return;
        advanceDialogue();
    });

    // space / enter does the same, sugested by ai
    document.addEventListener("keydown", (event) => {
        if (event.target.matches("input, textarea")) return;
        if (window.location.hash === "#story" && (event.key === " " || event.key === "Enter")) {
            event.preventDefault();
            advanceDialogue();
        }
    });

    // hash
    window.addEventListener("hashchange", () => {
        if (window.location.hash === "#story") showLine(currentLine);
        else stopTyping();
    });
}