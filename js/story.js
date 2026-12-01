import { dialogues } from "./story-data.js";
import { playSFX, loopSFX, stopSFX, playBGM, stopBGM } from "./audio.js";
import { unlockPhone, openPhone, closePhone, unlock_sign } from "./phone.js";


const simState = {
    playerName: "",
    affection: 40,
    somethingUnlocked: false
};

let activeSceneKey = "story";
let currentLine = 0;
let hasActiveChoices = false;
let currentBg = "";
let currentSprite = "";
let currentVoice = "";
let stoppedForStory = false;
let showLineRef = null;

const displayName = () => simState.playerName || "Player";
const fillName = (str) => (str || "").replaceAll("{name}", displayName());

// preloads all backgrounds and sprites so transitions dont flicker
function preloadAssets() {
    const urls = new Set();
    for (const scene of Object.values(dialogues)) {
        for (const entry of scene.lines) {
            if (entry.bg) urls.add(entry.bg);
            if (entry.sprite) urls.add(entry.sprite);
        }
    }
    urls.forEach((src) => {
        const img = new Image();
        img.src = src;
    });
}

function setTrackSelectorHidden(hidden) {
    document.body.classList.toggle("story-active", hidden);
    const trackDisc = document.getElementById("track-rotary");
    const unit = trackDisc?.closest(".rotary-unit, .rotary-control, .rotary-item, .option-group") || trackDisc?.parentElement;
    if (unit && !unit.querySelector("#sfx-rotary, #bgm-rotary")) {
        unit.style.display = hidden ? "none" : "";
    }
}

export function startScene(sceneKey = "story") {
    activeSceneKey = dialogues[sceneKey] ? sceneKey : "story";
    currentLine = 0;
    currentSprite = "";
    currentVoice = "";
    stoppedForStory = true;
    stopBGM();
    setTrackSelectorHidden(true);

    const spriteEl = document.getElementById("story-sprite");
    if (spriteEl) spriteEl.removeAttribute("src");

    const wrap = document.querySelector(".vn-character");
    if (wrap) {
        wrap.style.display = "none";
        wrap.style.opacity = "";
        wrap.style.transition = "";
    }

    const stage = document.querySelector(".story-background");
    if (stage) stage.style.setProperty("--bg-opacity", "1");

    const alreadyOnStory = window.location.hash === "#story";
    window.location.hash = "#story";
    if (alreadyOnStory && showLineRef) showLineRef(0);
}

export const startStoryScene = startScene;
export const hasDialogueScene = (sceneKey) => Boolean(dialogues[sceneKey]);

// fades character sprite in
export function fadeInSprite(durationMs = 500) {
    return () => {
        const wrap = document.querySelector(".vn-character");
        if (!wrap) return;
        wrap.style.transition = "none";
        wrap.style.opacity = "0";
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                wrap.style.transition = `height 0.25s ease, opacity ${durationMs}ms ease`;
                wrap.style.opacity = "1";
            });
        });
    };
}

// fades character sprite out
export function fadeOutSprite(durationMs = 500) {
    return () => {
        const wrap = document.querySelector(".vn-character");
        if (!wrap) return;
        wrap.style.transition = `height 0.25s ease, opacity ${durationMs}ms ease`;
        wrap.style.opacity = "0";
    };
}


// sets up story state and input listeners
export function initStory() {
    preloadAssets();

    const stageEl         = document.querySelector(".story-background");
    const characterWrap   = stageEl?.querySelector(".vn-character");
    const stageSprite     = document.getElementById("story-sprite");
    const vnOverlay       = document.getElementById("story");
    const vnName          = document.getElementById("vn-name");
    const vnText          = document.getElementById("vn-text");
    const vnChoices       = document.getElementById("vn-choices");
    const vnNextIndicator = document.querySelector(".vn-next-indicator");

    const paperEl      = document.getElementById("paper");
    const paperTitleEl = document.getElementById("paper-title");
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

    // updates the popup card and syncs player name input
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

        paperEl.style.animation = "none";
        void paperEl.offsetWidth;
        paperEl.style.animation = "";
    }

    paperBodyEl?.addEventListener("input", (event) => {
        if (event.target.id === "player-name-input") {
            simState.playerName = event.target.value.trim();
        }
    });

    paperCloseEl?.addEventListener("click", (event) => {
        event.stopPropagation();
        hidePaper();
    });

    const affectionHud       = document.getElementById("affection-hud");
    const affectionFill      = document.getElementById("affection-fill");
    const affectionScoreText = document.getElementById("affection-score-text");
    const affectionDelta     = document.getElementById("affection-delta");
    let affectionTimers = [];

    // animates the affection bar and plays sfx
    function changeAffection(amount) {
        const prevScore = simState.affection;
        const nextScore = Math.max(0, Math.min(100, prevScore + amount));
        simState.affection = nextScore;

        if (!affectionHud || !affectionFill || !affectionScoreText) return;

        affectionTimers.forEach(clearTimeout);
        affectionTimers = [];

        affectionHud.classList.remove("visible", "shaking");
        affectionFill.style.transition = "none";
        affectionFill.style.width = `${prevScore}%`;
        affectionScoreText.firstChild.textContent = `${prevScore}% `;
        if (affectionDelta) affectionDelta.textContent = "";

        affectionHud.hidden = false;
        void affectionHud.offsetWidth;
        affectionHud.classList.add("visible");

        const animateTimer = setTimeout(() => {
            affectionFill.style.transition = "";
            affectionFill.style.width = `${nextScore}%`;

            const sign = amount >= 0 ? `+${amount}` : `${amount}`;
            affectionScoreText.firstChild.textContent = `${nextScore}% `;
            if (affectionDelta) affectionDelta.textContent = `(${sign})`;

            affectionHud.classList.remove("shaking");
            void affectionHud.offsetWidth;
            affectionHud.classList.add("shaking");

            //added sfx logic for different conditionss
            playSFX(amount >= 0 ? "affectionPlus" : "affectionMinus");
        }, 600); //delay before sfx

        window.storyAffection = {
        get: () => simState.affection,
        change: (amount) => changeAffection(amount)
    };
        window.addStoryAffection = changeAffection;
        window.getStoryAffection = () => simState.affection;
        
        const fadeOutTimer = setTimeout(() => {
            affectionHud.classList.remove("visible", "shaking");
        }, 2400);

        const hideTimer = setTimeout(() => {
            affectionHud.hidden = true;
        }, 2800);

        affectionTimers.push(animateTimer, fadeOutTimer, hideTimer);
    }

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

    // types out dialogue text character by character
    function typeDialogue(text, { speed = 35, voice = "", choices = null } = {}) {
        stopTyping();
        fullCurrentText = text;
        pendingChoices = choices;
        vnText.textContent = "";
        vnChoices.innerHTML = "";
        hasActiveChoices = false;
        if (vnNextIndicator) vnNextIndicator.style.display = "none";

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

            if (voice && char.trim() !== "") playSFX(voice, { pitchJitter: 0.08 });

            if (charIndex >= fullCurrentText.length) {
                finishTyping();
                return;
            }

            let delay = speed;
            if (char === "." || char === "!" || char === "?") delay = speed * 15;
            else if (char === ",") delay = speed * 10;

            typingTimer = setTimeout(typeNextChar, delay);
        }

        typeNextChar();
    }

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

    // renders choice buttons and checks affection locks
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

            if (isLocked) {
                btn.classList.add("locked");
                btn.disabled = true;
                btn.setAttribute("data-no-sfx", "");
                btn.textContent = `[Requires ${choice.minAffection}% Affection] ${labelText}`;
                vnChoices.appendChild(btn);
                return;
            }

            btn.textContent = labelText;
            if (choice.sfx) btn.dataset.sfx = choice.sfx;

            btn.addEventListener("click", (event) => {
                event.stopPropagation();
                if (typeof choice.affection === "number") changeAffection(choice.affection);
                followTarget(choice);
            });
            vnChoices.appendChild(btn);
        });
    }

    function loadScene(sceneKey) {
        activeSceneKey = dialogues[sceneKey] ? sceneKey : "story";
        currentLine = 0;
        if (characterWrap) characterWrap.style.opacity = "";
        showLine(0);
    }

    // renders the current dialogue line stage visuals and audio
    // renders the current dialogue line stage visuals and audio
    function showLine(index) {
        const line = dialogues[activeSceneKey].lines[index];

        vnName.textContent = fillName(line.name);

        if (stageEl && line.bg !== undefined && line.bg !== currentBg) {
            currentBg = line.bg || "";
            stageEl.style.backgroundImage = currentBg ? `url("${currentBg}")` : "none";
            stageEl.style.setProperty("--scene-bg", currentBg ? `url('${currentBg}')` : "none");
        }

        //el donut touchas
        if (stageSprite && line.sprite !== undefined && line.sprite !== currentSprite) {
            currentSprite = line.sprite || "";
            if (currentSprite) {
                stageSprite.src = currentSprite;
                if (characterWrap) characterWrap.style.opacity = "";
            } else {
                stageSprite.removeAttribute("src");
            }
        }

        if (stageEl) {
            const spriteSize = line.size || "105vh";
            stageEl.style.setProperty("--sprite-height", spriteSize);
            if (characterWrap) {
                const hideSprite = spriteSize === "0vh" || spriteSize === "0" || !currentSprite;
                characterWrap.style.display = hideSprite ? "none" : "flex";
            }

            // sprite position logic for dialogue js
            const posPresets = { left: "-25vw", center: "0px", right: "25vw" };
            if (line.pos !== undefined) {
                stageEl.style.setProperty("--sprite-x", posPresets[line.pos] ?? line.pos);
            }
            if (line.x !== undefined) stageEl.style.setProperty("--sprite-x", line.x);
            if (line.y !== undefined) stageEl.style.setProperty("--sprite-y", line.y);
        }

        // sprite fade logicss
        if (window.location.hash === "#story") {
            if (typeof line.affection === "number") changeAffection(line.affection);
            if (line.action === fadeInSprite || line.action === fadeOutSprite) {
                line.action(500)();
            } else if (typeof line.action === "function") {
                line.action();
            }
        // unlock sign when uncle finishes teaching it
        if (line.unlock_sign) {
            unlock_sign(line.unlock_sign);
        }

        updatePaper(line.paper);

        if (window.location.hash === "#story") {
            if (line.stopSfx) {
                if (typeof line.stopSfx === "object") {
                    const target = line.stopSfx.name === true ? undefined : line.stopSfx.name;
                    stopSFX(target, line.stopSfx.duration ?? 800);
                } else {
                    const target = line.stopSfx === true ? undefined : line.stopSfx;
                    stopSFX(target, line.stopSfxDuration ?? 800);
                }
            }
            if (line.loopSfx) loopSFX(line.loopSfx);
            if (line.sfx) playSFX(line.sfx);
            if (line.bgm !== undefined) {
                if (line.bgm === null) stopBGM();
                else playBGM(line.bgm);
            }
        }

        if (line.voice !== undefined) {
            currentVoice = line.voice;
        }

        typeDialogue(fillName(line.text), {
            speed: line.speed,
            voice: currentVoice,
            choices: line.choices
        });

        if (window.SignManager) {
            if (line.signChallenge) {
                const challenge = line.signChallenge;
                window.SignManager.setChallenge({
                    sign: challenge.sign,
                    prompt: challenge.prompt,
                    holdMs: challenge.holdMs || 1000,
                    onSuccess: () => {
                        if (challenge.unlock_sign) {
                            unlock_sign(challenge.unlock_sign);
                        }
                        followTarget(challenge);
                    }
                });
            } else {
                window.SignManager.setChallenge(null);
            }
        }
    }

    if (window.SignManager) {
            if (line.signChallenge) {
                const challenge = line.signChallenge;
                window.SignManager.setChallenge({
                    sign: challenge.sign,
                    prompt: challenge.prompt,
                    holdMs: challenge.holdMs || 1000,
                    onSuccess: () => {
                        if (challenge.unlock_sign) {
                            unlock_sign(challenge.unlock_sign);
                        }
                        followTarget(challenge);
                    }
                });
            } else {
                window.SignManager.setChallenge(null);
            }
        }
    }

    showLineRef = showLine;

    function is_phone_open() {
        const panel_el = document.getElementById("phone-panel");
        return Boolean(panel_el && !panel_el.hidden);
    }

    // advances to the next line or scene
    function advanceDialogue() {
        if (is_phone_open()) return;
        if (isTyping) {
            finishTyping();
            return;
        }
        if (hasActiveChoices) return;

        const scene = dialogues[activeSceneKey];
        const currentObj = scene.lines[currentLine];
        if (currentObj?.signChallenge) return;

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

    // stops menu music and hides track selector during story
    function syncStoryHash() {
        const hash = window.location.hash;
        const inStory = hash === "#story";
        document.body.classList.toggle("in-story", inStory);

        if (inStory) {
            if (!stoppedForStory) {
                stoppedForStory = true;
                stopBGM();
            }
            setTrackSelectorHidden(true);
            showLine(currentLine);
        } else {
            stopTyping();
            stopSFX();
            if (!hash || hash === "#" || hash === "#main") {
                setTrackSelectorHidden(false);
                if (stoppedForStory) {
                    stoppedForStory = false;
                    playBGM();
                }
            }
        }
    }

    loadScene("story");
    syncStoryHash();


    vnOverlay?.addEventListener("click", (event) => {
        if (is_phone_open()) return;
        if (event.target.closest(".vn-skip, .paper-card, #phone-toggle, #phone-panel")) return;
        advanceDialogue();
    });

    document.addEventListener("keydown", (event) => {
        if (event.target.matches("input, textarea")) return;
        if (is_phone_open()) {
            if (event.key === "Escape") closePhone();
            return;
        }
        if (window.location.hash === "#story" && (event.key === " " || event.key === "Enter")) {
            event.preventDefault();
            advanceDialogue();
        }
    });

    window.addEventListener("hashchange", syncStoryHash);
}

    