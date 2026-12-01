// add new signs and image paths here later
const sign_catalog = {
    a: {
        title: "letter a",
        img: "images/signs/a.png",
        desc: "closed fist with your thumb resting along the side."
    },
    b: {
        title: "letter b",
        img: "images/signs/b.png",
        desc: "flat open palm with fingers straight up and thumb tucked in."
    },
    c: {
        title: "letter c",
        img: "images/signs/c.png",
        desc: "curve your fingers and thumb into a c shape."
    },
    d: {
        title: "letter d",
        img: "images/signs/d.png",
        desc: "index finger pointing up while the other fingers touch the thumb."
    },
    e: {
        title: "letter e",
        img: "images/signs/e.png",
        desc: "curl all four fingers down toward your tucked thumb."
    },
    f: {
        title: "letter f",
        img: "images/signs/f.png",
        desc: "index and thumb tips pinched together, other three fingers up."
    },
    g: {
        title: "letter g",
        img: "images/signs/g.png",
        desc: "index finger and thumb pointing sideways parallel to each other."
    },
    h: {
        title: "letter h",
        img: "images/signs/h.png",
        desc: "index and middle fingers extended sideways together."
    },
    i: {
        title: "letter i",
        img: "images/signs/i.png",
        desc: "closed fist with only your pinky finger raised."
    },
    s: {
        title: "letter s",
        img: "images/signs/s.png",
        desc: "closed fist with your thumb wrapped across the front."
    },
    twin: {
        title: "twin",
        img: "images/signs/twin.png",
        desc: "two fingers held up together."
    },
    major1: {
        title: "major",
        img: "images/signs/major1.png",
        desc: "special sign taught by uncle."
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
        img.src = entry.img;
        img.alt = entry.title;

        // fallback if image isnt added yett
        img.onerror = function () {
            img.remove();
            const fallback = document.createElement("span");
            fallback.className = "sign_card_fallback";
            fallback.textContent = key;
            img_wrap.appendChild(fallback);
        };

        img_wrap.appendChild(img);

        const info = document.createElement("div");
        info.className = "sign_card_info";

        const title = document.createElement("div");
        title.className = "sign_card_title";
        title.textContent = entry.title;

        const desc = document.createElement("p");
        desc.className = "sign_card_desc";
        desc.textContent = entry.desc;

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