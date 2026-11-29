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
    const learnMoreButton = document.getElementById("learnMoreButton");
    const jumpscare = document.getElementById("jumpscare");
    if (!learnMoreButton || !jumpscare) return;

    learnMoreButton.addEventListener("click", (event) => {
        event.preventDefault();
        window.location.hash = "LearnMore";

        // wait a moment for the section to appear, then restart the animation
        setTimeout(() => {
            jumpscare.style.display = "flex";
            jumpscare.classList.remove("shrinking");
            void jumpscare.offsetWidth; // force reflow so the animation restarts
            jumpscare.classList.add("shrinking");
        }, 100);
    });

    // leaving About Us hides it again
    window.addEventListener("hashchange", () => {
        if (window.location.hash !== "#LearnMore") {
            jumpscare.style.display = "none";
            jumpscare.classList.remove("shrinking");
        }
    });
}