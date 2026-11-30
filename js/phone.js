


const phoneToggle = document.getElementById("phone-toggle");
const phonePanel = document.getElementById("phone-panel");
const phoneClose = document.getElementById("phone-close");


export function unlockPhone() {
    if (phoneToggle) phoneToggle.style.display = "flex";
}

export function openPhone() {
    if (phoneToggle) phoneToggle.style.display = "none";
    if (phonePanel) phonePanel.style.display = "flex";
}

export function closePhone() {
    if (phonePanel) phonePanel.style.display = "none";
    if (phoneToggle) phoneToggle.style.display = "flex";
}

const phoneHomeScreen = document.getElementById("phone-home-screen");
const phoneAppView = document.getElementById("phone-app-view");
const phoneHomeButton = document.querySelector(".phone-home");

const phoneApps = {
    messages: `
        <h3>Messages</h3>
        <p>No messages yet.</p>
    `,

    dictionary: `
        <h3>Dictionary</h3>
        <p>Welcome to the sign language dictionary.</p>
    `,

    notes: `
        <h3>Notes</h3>
        <p>No notes saved.</p>
    `,

    settings: `
        <h3>Settings</h3>
        <p>Device settings.</p>
        <p>Version 1.0</p>
    `
};

export function openApp(appName) {
    if (!phoneApps[appName] || !phoneHomeScreen || !phoneAppView) return;

    phoneHomeScreen.hidden = true;
    phoneAppView.hidden = false;
    phoneAppView.innerHTML = phoneApps[appName];

    const header = document.querySelector(".phone-app-header span");
    if (header) header.textContent = appName.toUpperCase();
}

export function returnToPhoneHome() {
    if (!phoneHomeScreen || !phoneAppView) return;

    phoneAppView.hidden = true;
    phoneHomeScreen.hidden = false;
    phoneAppView.innerHTML = "";

    const header = document.querySelector(".phone-app-header span");
    if (header) header.textContent = "PHONE";
}

//to export to main.js
export function initPhone(){

    //hides at first
    if (phoneToggle) phoneToggle.style.display = "none";
    if (phonePanel) phonePanel.style.display = "none";

    //make lickable
    phoneToggle?.addEventListener("click", () => openPhone());
    phoneClose?.addEventListener("click", closePhone);
    phoneHomeButton?.addEventListener("click", returnToPhoneHome);

    document.querySelectorAll(".phone-app-icon").forEach((icon) => {
        icon.addEventListener("click", () => openApp(icon.dataset.app));
    });

    //hides if outside of story
    window.addEventListener("hashchange", () => {
        if (window.location.hash !== "#story") {
            if (phonePanel) phonePanel.style.display = "none";
            if (phoneToggle) phoneToggle.style.display = "none";
        }
    });
}