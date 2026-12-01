// Small, isolated About Us and accessibility effects.
export function initEffects() {
    // Option 2: random YouTube embeds (IDs only, not full URLs).
    const option2 = document.getElementById("opt-2");
    const attentionVideo = document.getElementById("attention-video");
    const mrbeastVideo = document.getElementById("mrbeast-video");
    const videos = [
        // Replace these with real video IDs.
        "VIDEO_ID_1", "VIDEO_ID_2", "VIDEO_ID_3", "VIDEO_ID_4", "VIDEO_ID_5"
    ];
    let lastVideo = null;
    if (option2 && attentionVideo && mrbeastVideo) {
        option2.addEventListener("change", () => {
            if (!option2.checked) {
                attentionVideo.style.display = "none";
                mrbeastVideo.src = "";
                return;
            }
            const validVideos = videos.filter(id => id && !id.startsWith("VIDEO_ID_"));
            if (!validVideos.length) {
                console.warn("Add real YouTube video IDs to js/effects.js first.");
                option2.checked = false;
                return;
            }
            let pick;
            do { pick = validVideos[Math.floor(Math.random() * validVideos.length)]; }
            while (validVideos.length > 1 && pick === lastVideo);
            lastVideo = pick;
            attentionVideo.style.display = "block";
            mrbeastVideo.src = `https://www.youtube.com/embed/${pick}?autoplay=1`;
        });
    }

    // Elephant video timer: starts only while About Us is active; reset on exit.
    const video = document.getElementById("myVideo");
    if (video) {
        let timer = null;
        const reset = () => {
            clearTimeout(timer);
            video.pause(); video.currentTime = 0; video.style.display = "none";
            if (location.hash === "#LearnMore") {
                timer = setTimeout(() => {
                    video.style.display = "block";
                    video.play().catch(err => console.warn("Elephant video autoplay blocked:", err));
                }, 10000); // ten seconds
            }
        };
        video.addEventListener("ended", () => { video.style.display = "none"; video.currentTime = 0; });
        window.addEventListener("hashchange", reset);
        reset();
    }
}
