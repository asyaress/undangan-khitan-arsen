const body = document.body;
const openingScreen = document.getElementById("opening-screen");
const openInvitationButton = document.getElementById("open-invitation");
const revealItems = document.querySelectorAll(".reveal");
const musicToggle = document.getElementById("music-toggle");
const musicIcon = musicToggle?.querySelector(".floating-music__icon");
const musicText = musicToggle?.querySelector(".floating-music__text");
const player = document.getElementById("youtube-player");

let isPlaying = false;
let invitationOpened = false;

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
