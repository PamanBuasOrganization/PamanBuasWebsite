export const sign_catalog = {
    Hi: {
        label: "Hi",
        image: "ASLsigns/Hi.png",
        description: "Open hand near the forehead, moving outward."
    },
    Bye: {
        label: "Bye",
        image: "ASLsigns/Bye.png",
        description: "Open palm facing out, waving fingers."
    },
    Me: {
        label: "Me",
        image: "ASLsigns/Me.png",
        description: "Point your index finger toward your chest."
    },
    you: {
        label: "You",
        image: "ASLsigns/You.png",
        description: "Point your index finger forward."
    },
    your: {
        label: "Your",
        image: "ASLsigns/Your.png",
        description: "Flat open palm facing forward."
    },
    name: {
        label: "Name",
        image: "ASLsigns/Name.png",
        description: "Tap the index and middle fingers of both hands together twice."
    },
    what: {
        label: "What",      
        image: "ASLsigns/What.png",
        description: "Open palms facing up, shaking slightly side to side."
    },
    How: {
        label: "How",
        image: "ASLsigns/How.png",
        description: "Curved hands back-to-back, rolling forward."
    },
    i_love_you: {
        label: "I Love You 🤟",
        image: "ASLsign/ily.jpg",
        description: "Extend your thumb, index finger, and pinky."
    },
    Day: {
        label: "Day",
        image: "ASLsigns/day.png",
        description: "Index finger points up and arcs down onto your opposite arm."
    }
};

const unlocked_signs = [];
let last_unlocked_sign = "";

function render_sign_index() {
    const grid_el = document.getElementById("sign_index_grid");
    const empty_el = document.getElementById("index_empty_msg");
    const count_el = document.getElementById("sign_count_label");

    if (!grid_el) return;

    if (count_el) {
        count_el.textContent = unlocked_signs.length + " learned";
    }

    if (unlocked_signs.length === 0) {
        grid_el.innerHTML = "";
        if (empty_el) empty_el.hidden = false;
        return;
    }

    if (empty_el) empty_el.hidden = true;
    grid_el.innerHTML = "";

    // build each card in the 2xn grid
    for (let idx = 0; idx < unlocked_signs.length; idx++) {
        const key = unlocked_signs[idx];
        const entry = sign_catalog[key];
        if (!entry) continue;

        const card = document.createElement("div");
        card.className = "sign_card";

        const img_wrap = document.createElement("div");
        img_wrap.className = "sign_card_img_wrap";

        const img = document.createElement("img");
        img.className = "sign_card_img";
        img.src = entry.image;
        img.alt = entry.label;

        // fallback if image isnt added yet
        img.onerror = function () {
            img.remove();
            const fallback = document.createElement("span");
            fallback.className = "sign_card_fallback";
            fallback.textContent = entry.label;
            img_wrap.appendChild(fallback);
        };

        img_wrap.appendChild(img);

        const info = document.createElement("div");
        info.className = "sign_card_info";

        const title = document.createElement("div");
        title.className = "sign_card_title";
        title.textContent = entry.label;

        const desc = document.createElement("p");
        desc.className = "sign_card_desc";
        desc.textContent = entry.description;

        info.appendChild(title);
        info.appendChild(desc);

        card.appendChild(img_wrap);
        card.appendChild(info);
        grid_el.appendChild(card);
    }
}

// reveals the mini phone in the corner
export function unlockPhone() {
    const toggle_el = document.getElementById("phone-toggle");
    if (toggle_el) {
        toggle_el.hidden = false;
    }
    render_sign_index();
}

// reveals the mini phone when called from dialogue
export function openPhone() {
    unlockPhone();
}

function show_index_modal() {
    const panel_el = document.getElementById("phone-panel");
    const dot_el = document.getElementById("phone_notif_dot");

    render_sign_index();

    if (panel_el) {
        panel_el.hidden = false;
    }
    if (dot_el) {
        dot_el.hidden = true;
    }
}

export function closePhone() {
    const panel_el = document.getElementById("phone-panel");
    if (panel_el) {
        panel_el.hidden = true;
    }
}

// call this after uncle teaches a sign
export function unlock_sign(sign_key) {
    if (!sign_key || !sign_catalog[sign_key]) return false;

    if (unlocked_signs.indexOf(sign_key) === -1) {
        unlocked_signs.push(sign_key);
        last_unlocked_sign = sign_key;
        render_sign_index();

        const dot_el = document.getElementById("phone_notif_dot");
        const panel_el = document.getElementById("phone-panel");
        if (dot_el && (!panel_el || panel_el.hidden)) {
            dot_el.hidden = false;
        }
        return true;
    }
    return false;
}

let phone_initialized = false;

// sets up phone button listeners
export function initPhone() {
    if (phone_initialized) return;
    phone_initialized = true;

    const toggle_el = document.getElementById("phone-toggle");
    const put_away_el = document.getElementById("phone_put_away");

    if (toggle_el) {
        toggle_el.addEventListener("click", function (ev) {
            ev.stopPropagation();
            show_index_modal();
        });
    }

    if (put_away_el) {
        put_away_el.addEventListener("click", function (ev) {
            ev.stopPropagation();
            closePhone();
        });
    }

    render_sign_index();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPhone);
} else {
    initPhone();
}

window.openPhone = openPhone;
window.unlockPhone = unlockPhone;
window.closePhone = closePhone;
window.unlock_sign = unlock_sign;