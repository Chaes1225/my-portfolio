// --- NAVIGATION: scroll state, progress line, active link ---
const nav = document.querySelector("nav");
const navLinks = document.querySelector(".nav-links");
const hamburger = document.querySelector(".hamburger");
const navAnchors = document.querySelectorAll(".nav-links a");

function updateScrollUI() {
    nav.classList.toggle("scrolled", window.scrollY > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    document.documentElement.style.setProperty("--scroll-progress", progress.toFixed(4));
}

let scrollTicking = false;
window.addEventListener("scroll", () => {
    if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(() => {
            updateScrollUI();
            scrollTicking = false;
        });
    }
}, { passive: true });
window.addEventListener("resize", updateScrollUI);
updateScrollUI();

// Highlight the nav link for the section in view
if ("IntersectionObserver" in window) {
    const sectionToLink = {
        home: "#home",
        games: "#games",
        collaboration: "#games",
        contact: "#contact"
    };
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const target = sectionToLink[entry.target.id];
            navAnchors.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === target);
            });
        });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(sectionToLink).forEach((id) => {
        const section = document.getElementById(id);
        if (section) sectionObserver.observe(section);
    });
}

// --- HAMBURGER MENU ---
function setMenu(open) {
    hamburger.classList.toggle("active", open);
    navLinks.classList.toggle("active", open);
    hamburger.setAttribute("aria-expanded", String(open));
    hamburger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

hamburger.addEventListener("click", () => {
    setMenu(!navLinks.classList.contains("active"));
});

navAnchors.forEach((n) => n.addEventListener("click", () => {
    setMenu(false);
}));

window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navLinks.classList.contains("active")) {
        setMenu(false);
        hamburger.focus();
    }
});

document.addEventListener("click", (e) => {
    if (navLinks.classList.contains("active") && !e.target.closest("nav")) {
        setMenu(false);
    }
});

// --- SCROLL REVEAL ---
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("reveal-ready");
    const revealTargets = document.querySelectorAll(".section-title, .section-subtitle, .game-card");
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

    revealTargets.forEach((el) => {
        el.classList.add("reveal");
        if (el.classList.contains("game-card")) {
            const siblings = [...el.parentElement.children];
            const delay = Math.min(siblings.indexOf(el) * 70, 280);
            el.style.transitionDelay = delay + "ms";
        }
        revealObserver.observe(el);
    });
}

// --- CARD SPOTLIGHT ---
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".game-card").forEach((card) => {
        card.addEventListener("pointermove", (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
            card.style.setProperty("--my", (e.clientY - rect.top) + "px");
        });
    });
}

// --- VIDEO MODAL ---
const modal = document.getElementById("videoModal");
const closeBtn = document.querySelector(".close-btn");
const videoButtons = document.querySelectorAll(".trigger-video");
const videoContainer = document.querySelector(".video-container");
let lastFocused = null;
let closeTimer = null;

videoButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
        const videoSrc = this.getAttribute("data-video");
        lastFocused = this;

        if (closeTimer) {
            clearTimeout(closeTimer);
            closeTimer = null;
        }

        if (videoSrc.includes("youtube.com") || videoSrc.includes("youtu.be")) {
            videoContainer.innerHTML = `
                <iframe id="modalVideo" src="${videoSrc}" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>
            `;
        } else {
            videoContainer.innerHTML = `
                <video id="modalVideo" controls autoplay muted playsinline>
                    <source src="${videoSrc}" type="video/mp4">
                    Your browser does not support the video tag.
                </video>
            `;
        }

        modal.classList.add("active");
        document.body.classList.add("modal-open");
        requestAnimationFrame(() => closeBtn.focus({ preventScroll: true }));
    });
});

function closeModal() {
    if (!modal.classList.contains("active")) return;
    modal.classList.remove("active");
    document.body.classList.remove("modal-open");

    const video = document.querySelector("#modalVideo");
    if (video && video.tagName === "VIDEO") video.pause();

    closeTimer = setTimeout(() => {
        videoContainer.innerHTML = "";
        closeTimer = null;
    }, 250);

    if (lastFocused) {
        lastFocused.focus({ preventScroll: true });
        lastFocused = null;
    }
}

closeBtn.addEventListener("click", closeModal);

modal.addEventListener("click", (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
        closeModal();
    }
});
