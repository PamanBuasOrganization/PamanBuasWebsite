// screen state

export function initScreenRouter() {
    const optionsBackBtn = document.getElementById("options-back-btn");
    const accToggle = document.getElementById("acc-toggle");

    // go back button
    const backBtn = document.createElement("a");
    backBtn.href = "#main";
    backBtn.className = "disc-back-btn";
    backBtn.textContent = "Go back ;)";
    document.body.appendChild(backBtn);

    // which screen to return to when leaving options
    let screenBeforeOptions = "#main";
    let lastScreen = window.location.hash || "#main";

    function syncScreenState() {
        const hash = window.location.hash;
        document.body.classList.toggle("in-options", hash === "#options");
        document.body.classList.toggle("in-learnmore", hash === "#LearnMore");
    }

    window.addEventListener("hashchange", () => {
        const nowScreen = window.location.hash || "#main";
        if (nowScreen === "#options" && lastScreen !== "#options") {
            screenBeforeOptions = lastScreen;
        }
        lastScreen = nowScreen;
        syncScreenState();
    });
    syncScreenState();

    // from options, go back to wherever we came from in the story
    backBtn.addEventListener("click", (event) => {
        event.preventDefault();
        window.location.hash = document.body.classList.contains("in-options")
            ? screenBeforeOptions
            : "#main";
    });

    // any options link, point the hidden backlink at the current screen, close the panel
    document.querySelectorAll('a[href="#options"]').forEach((link) => {
        link.addEventListener("click", () => {
            const currentScreen = window.location.hash || "#main";
            if (currentScreen !== "#options" && optionsBackBtn) {
                optionsBackBtn.href = currentScreen;
            }
            if (accToggle) accToggle.checked = false;
        });
    });

    // placeholder links (href="#") shouldnt jump the page
    document.querySelectorAll('a[href="#"]').forEach((link) => {
        link.addEventListener("click", (event) => event.preventDefault());
    });
}

export function initJumpscare() {
    const jumpscare = document.getElementById("jumpscare");
    const jumpscareAudio = document.getElementById("jumpscareAudio");
    if (!jumpscare) return;

    let triggeredForVisit = false;

    function hideJumpscare() {
        jumpscare.style.display = "none";
        jumpscare.classList.remove("shrinking");
        if (jumpscareAudio) {
            jumpscareAudio.pause();
            jumpscareAudio.currentTime = 0;
        }
        triggeredForVisit = false;
    }

    function triggerJumpscare() {
        if (triggeredForVisit) return;
        triggeredForVisit = true;
        jumpscare.style.display = "flex";
        jumpscare.classList.remove("shrinking");
        void jumpscare.offsetWidth;
        jumpscare.classList.add("shrinking");
        if (jumpscareAudio) {
            jumpscareAudio.currentTime = 0;
            jumpscareAudio.play().catch((error) => {
                console.warn("Jumpscare audio could not play:", error);
            });
        }
    }

    function sync() {
        if (window.location.hash === "#LearnMore") triggerJumpscare();
        else hideJumpscare();
    }

    window.addEventListener("hashchange", sync);
    sync();
}
