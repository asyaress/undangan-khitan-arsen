const body = document.body;
const openingScreen = document.getElementById("opening-screen");
const openInvitationButton = document.getElementById("open-invitation");
const revealItems = document.querySelectorAll(".reveal");
const musicToggle = document.getElementById("music-toggle");
const musicIcon = musicToggle?.querySelector(".floating-music__icon");
const musicText = musicToggle?.querySelector(".floating-music__text");
const player = document.getElementById("youtube-player");
const eventTitle = document.getElementById("event-title");
const eventSchedule = document.getElementById("event-schedule");
const eventLocation = document.getElementById("event-location");
const closingAddress = document.getElementById("closing-address");

const eventAddress = "Jl. Gerilya Gg. Masjid Blok B2 No.39 RT.48<br>Sungai Pinang Dalam";
const eventDetails = {
    "13": {
        title: "Prosesi Khitan & Doa Bersama",
        schedule: "Sabtu, 13 Juni 2026<br>Ba'da sholat Magrib"
    },
    "14": {
        title: "Tasyakuran Khitan",
        schedule: "Minggu, 14 Juni 2026<br>10.00 - 14.00 WITA"
    }
};

let isPlaying = false;
let invitationOpened = false;

function getEventDateParam() {
    const params = new URLSearchParams(window.location.search);
    const namedParams = ["date", "tanggal", "hari", "tgl", "d", "parameter", "param"];

    for (const name of namedParams) {
        const value = params.get(name);

        if (value && eventDetails[value]) {
            return value;
        }
    }

    for (const date of Object.keys(eventDetails)) {
        if (params.has(date) || window.location.hash === `#${date}`) {
            return date;
        }
    }

    return "14";
}

function applyEventDetails() {
    const selectedDate = getEventDateParam();
    const details = eventDetails[selectedDate] || eventDetails["14"];

    body.dataset.eventDate = selectedDate;

    if (eventTitle) {
        eventTitle.textContent = details.title;
    }

    if (eventSchedule) {
        eventSchedule.innerHTML = details.schedule;
    }

    if (eventLocation) {
        eventLocation.innerHTML = eventAddress;
    }

    if (closingAddress) {
        closingAddress.innerHTML = eventAddress;
    }
}

function commandPlayer(funcName) {
    if (!player || !player.contentWindow) {
        return;
    }

    player.contentWindow.postMessage(JSON.stringify({
        event: "command",
        func: funcName,
        args: []
    }), "*");
}

function updateMusicUi() {
    if (!musicToggle || !musicIcon || !musicText) {
        return;
    }

    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.setAttribute("aria-label", isPlaying ? "Pause musik" : "Putar musik");
    musicIcon.textContent = isPlaying ? "||" : ">";
    musicText.textContent = isPlaying ? "Pause" : "Play";
}

function playMusic() {
    commandPlayer("unMute");
    commandPlayer("playVideo");
    isPlaying = true;
    updateMusicUi();
}

function pauseMusic() {
    commandPlayer("pauseVideo");
    isPlaying = false;
    updateMusicUi();
}

function openInvitation() {
    if (invitationOpened) {
        return;
    }

    invitationOpened = true;
    body.classList.add("invitation-opening");
    playMusic();

    window.setTimeout(() => {
        body.classList.add("invitation-opened");
        body.classList.remove("invitation-opening");
        openingScreen?.setAttribute("aria-hidden", "true");
    }, 960);
}

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.18 });

    revealItems.forEach((item) => observer.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
}

applyEventDetails();
updateMusicUi();

if (openInvitationButton) {
    openInvitationButton.addEventListener("click", openInvitation);
}

if (musicToggle && player) {
    musicToggle.addEventListener("click", () => {
        if (!invitationOpened) {
            openInvitation();
            return;
        }

        if (isPlaying) {
            pauseMusic();
        } else {
            playMusic();
        }
    });
}
