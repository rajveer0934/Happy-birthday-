/* ==========================================================================
   Magical Birthday Website — Vanilla JavaScript Interactions & Animations
   ========================================================================== */

(function () {
    "use strict";

    // Personalize the birthday person's name here (or pass ?name=Alex in URL)
    const DEFAULT_BIRTHDAY_NAME = "Satyam";

    const SPECIAL_MESSAGE =
        "Some days are special, but today is EXTRA special because it's your day! " +
        "May your life always be filled with happiness, laughter, love, and endless " +
        "beautiful memories. Keep shining and keep smiling!";

    const WISH_MESSAGE = "May all your dreams come true!";

    const BALLOON_THEMES = ["b-pink", "b-purple", "b-blue", "b-gold", "b-peach"];
    const BALLOON_THEME_COLORS = {
        "b-pink": "#ff7eb9",
        "b-purple": "#b88cff",
        "b-blue": "#7ec8ff",
        "b-gold": "#ffd166",
        "b-peach": "#ff9275"
    };
    const CONFETTI_COLORS = [
        "#ff7eb9",
        "#b88cff",
        "#7ec8ff",
        "#ffd166",
        "#ff9ebb",
        "#ffe89e",
        "#a0e7e5"
    ];

    // DOM References
    const birthdayNameEl = document.getElementById("birthday-name");
    const balloonsStage = document.getElementById("balloons-stage");
    const confettiStage = document.getElementById("confetti-stage");
    const popperLeft = document.getElementById("popper-left");
    const popperRight = document.getElementById("popper-right");
    const surpriseBtn = document.getElementById("surprise-btn");
    const surpriseHint = document.getElementById("surprise-hint");
    const birthdayCake = document.getElementById("birthday-cake");
    const wishBtn = document.getElementById("wish-btn");
    const wishResult = document.getElementById("wish-result");
    const typewriterText = document.getElementById("typewriter-text");
    const typewriterCursor = document.getElementById("typewriter-cursor");
    const messageSection = document.getElementById("message-section");
    const finaleSection = document.getElementById("finale");
    const fireworksStage = document.getElementById("fireworks-stage");
    const replayBtn = document.getElementById("replay-btn");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const sections = Array.from(document.querySelectorAll(".section"));

    // State
    let activeConfetti = [];
    let confettiFrameId = null;
    let typewriterTimerId = null;
    let hasTypedMessage = false;
    let fireworksIntervalId = null;
    let isFinaleVisible = false;
    const triggeredBalloonSections = new Set();

    // ======================================================================
    // 1. Personalize Name (Supports ?name=CustomName)
    // ======================================================================
    function initBirthdayName() {
        const params = new URLSearchParams(window.location.search);
        const customName = params.get("name");
        const finalName = customName && customName.trim()
            ? customName.trim().slice(0, 40)
            : DEFAULT_BIRTHDAY_NAME;
        birthdayNameEl.textContent = finalName;
    }

    // ======================================================================
    // 2. Multi-Layer Starfield Generator
    // ======================================================================
    function populateStarLayer(containerId, count, minSize, maxSize) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const fragment = document.createDocumentFragment();
        for (let i = 0; i < count; i++) {
            const star = document.createElement("span");
            const size = minSize + Math.random() * (maxSize - minSize);
            star.className = "star";

            if (Math.random() > 0.55) {
                star.classList.add("star-gold");
            }
            if (size > 4.2 && Math.random() > 0.45) {
                star.classList.add("star-four");
            }

            star.style.width = size.toFixed(1) + "px";
            star.style.height = size.toFixed(1) + "px";
            star.style.top = (Math.random() * 110 - 5).toFixed(2) + "%";
            star.style.left = (Math.random() * 100).toFixed(2) + "%";
            star.style.setProperty("--twinkle-duration", (2 + Math.random() * 3).toFixed(2) + "s");
            star.style.setProperty("--twinkle-delay", (-Math.random() * 4).toFixed(2) + "s");

            fragment.appendChild(star);
        }
        container.appendChild(fragment);
    }

    // ======================================================================
    // 3. Multi-Layer Scroll & Mouse Parallax Engine
    // ======================================================================
    function initParallax() {
        const scrollMouseNodes = Array.from(
            document.querySelectorAll("[data-parallax-scroll], [data-parallax-mouse]")
        );
        const cardParallaxNodes = Array.from(
            document.querySelectorAll("[data-card-parallax]")
        );

        let targetMouseX = 0;
        let targetMouseY = 0;
        let currentMouseX = 0;
        let currentMouseY = 0;
        let currentScrollY = window.scrollY;
        let rafPending = false;

        function updateTransforms() {
            currentMouseX += (targetMouseX - currentMouseX) * 0.08;
            currentMouseY += (targetMouseY - currentMouseY) * 0.08;
            currentScrollY = window.scrollY;

            // Sky, stars, clouds, bunting, hero card & side balloons
            for (const el of scrollMouseNodes) {
                const scrollFactor = parseFloat(el.dataset.parallaxScroll || "0");
                const mouseFactor = parseFloat(el.dataset.parallaxMouse || "0");
                const yScroll = -currentScrollY * scrollFactor;
                const xMouse = currentMouseX * mouseFactor * 120;
                const yMouse = currentMouseY * mouseFactor * 120;

                el.style.transform =
                    `translate3d(${xMouse.toFixed(2)}px, ${(yScroll + yMouse).toFixed(2)}px, 0)`;
            }

            // Gallery card image parallax relative to viewport center
            const viewportCenter = window.innerHeight * 0.5;
            for (const media of cardParallaxNodes) {
                const card = media.closest(".memory-card");
                if (!card) continue;
                const rect = card.getBoundingClientRect();
                const offsetFromCenter = rect.top + rect.height * 0.5 - viewportCenter;
                const factor = parseFloat(media.dataset.cardParallax || "0.06");
                const shiftY = Math.max(-24, Math.min(24, offsetFromCenter * factor));
                media.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
            }

            // Keep lerping smoothly if mouse hasn't settled
            if (
                Math.abs(targetMouseX - currentMouseX) > 0.002 ||
                Math.abs(targetMouseY - currentMouseY) > 0.002
            ) {
                requestAnimationFrame(updateTransforms);
            } else {
                rafPending = false;
            }
        }

        function scheduleParallax() {
            if (!rafPending) {
                rafPending = true;
                requestAnimationFrame(updateTransforms);
            }
        }

        window.addEventListener("scroll", scheduleParallax, { passive: true });
        window.addEventListener(
            "mousemove",
            (event) => {
                targetMouseX = (event.clientX / window.innerWidth - 0.5) * 2;
                targetMouseY = (event.clientY / window.innerHeight - 0.5) * 2;
                scheduleParallax();
            },
            { passive: true }
        );

        scheduleParallax();
    }

    // ======================================================================
    // 4. Floating Balloons & Click-to-Burst Effect
    // ======================================================================
    function createPopSparks(clientX, clientY, color) {
        const sparkCount = 12;
        for (let i = 0; i < sparkCount; i++) {
            const spark = document.createElement("span");
            spark.className = "pop-spark";
            const angle = (Math.PI * 2 * i) / sparkCount + Math.random() * 0.35;
            const distance = 36 + Math.random() * 48;

            spark.style.left = clientX + "px";
            spark.style.top = clientY + "px";
            spark.style.background =
                i % 2 === 0 ? color : CONFETTI_COLORS[i % CONFETTI_COLORS.length];
            spark.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
            spark.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);

            document.body.appendChild(spark);
            setTimeout(() => spark.remove(), 650);
        }
    }

    function getBalloonColor(balloonEl) {
        const target = balloonEl.querySelector(".floating-balloon-inner") || balloonEl;
        for (const theme of BALLOON_THEMES) {
            if (target.classList.contains(theme)) {
                return BALLOON_THEME_COLORS[theme];
            }
        }
        return "#ff7eb9";
    }

    function popBalloon(balloonEl, event) {
        if (!balloonEl || balloonEl.classList.contains("balloon-popped")) return;

        const rect = balloonEl.getBoundingClientRect();
        const x = event ? event.clientX : rect.left + rect.width * 0.5;
        const y = event ? event.clientY : rect.top + rect.height * 0.5;
        const sparkColor = getBalloonColor(balloonEl);

        balloonEl.classList.add("balloon-popped");
        createPopSparks(x, y, sparkColor);

        // Respawn static side balloons gently after a short pause; remove floating ones
        if (balloonEl.classList.contains("static-balloon")) {
            setTimeout(() => {
                balloonEl.classList.remove("balloon-popped");
            }, 2200);
        } else {
            setTimeout(() => balloonEl.remove(), 340);
        }
    }

    function spawnFloatingBalloon(options = {}) {
        if (!balloonsStage) return;

        const balloon = document.createElement("div");
        const inner = document.createElement("div");
        const shine = document.createElement("span");
        const string = document.createElement("span");

        const theme =
            options.theme ||
            BALLOON_THEMES[Math.floor(Math.random() * BALLOON_THEMES.length)];
        const size = options.size || 42 + Math.random() * 34;
        const duration = options.duration || 11 + Math.random() * 8;
        const swayDuration = 2.6 + Math.random() * 2.2;
        const drift = (Math.random() - 0.5) * 120;
        const leftPercent =
            options.left !== undefined ? options.left : 4 + Math.random() * 92;

        balloon.className = "floating-balloon";
        inner.className = `floating-balloon-inner ${theme}`;
        shine.className = "balloon-shine";
        string.className = "balloon-string";

        balloon.style.left = `${leftPercent}%`;
        balloon.style.setProperty("--b-size", `${size.toFixed(0)}px`);
        balloon.style.setProperty("--b-duration", `${duration.toFixed(2)}s`);
        balloon.style.setProperty("--b-sway-duration", `${swayDuration.toFixed(2)}s`);
        balloon.style.setProperty("--b-drift", `${drift.toFixed(0)}px`);
        balloon.style.zIndex = size > 60 ? "5" : "4";

        inner.appendChild(shine);
        inner.appendChild(string);
        balloon.appendChild(inner);

        balloon.addEventListener("click", (e) => popBalloon(balloon, e));
        balloon.addEventListener("animationend", () => balloon.remove());

        balloonsStage.appendChild(balloon);
    }

    function spawnBalloonCluster(count) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => spawnFloatingBalloon(), i * 240);
        }
    }

    function initBalloons() {
        // Attach pop handlers to hero side balloons
        document.querySelectorAll(".clickable-balloon").forEach((b) => {
            b.addEventListener("click", (e) => popBalloon(b, e));
        });

        // Launch an initial welcoming wave
        spawnBalloonCluster(7);

        // Continuously float new balloons while keeping DOM lightweight
        setInterval(() => {
            if (balloonsStage.childElementCount < 16) {
                spawnFloatingBalloon();
            }
        }, 1600);
    }

    // ======================================================================
    // 5. Party Poppers & Physics-Driven Confetti Engine
    // ======================================================================
    function createConfettiParticle(originX, originY, vx, vy) {
        const el = document.createElement("span");
        el.className = "confetti-particle";

        const color =
            CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
        const shapeRoll = Math.random();
        const width = 7 + Math.random() * 7;
        const height = shapeRoll > 0.65 ? width : 10 + Math.random() * 8;

        el.style.width = `${width.toFixed(1)}px`;
        el.style.height = `${height.toFixed(1)}px`;
        el.style.background = color;

        if (shapeRoll > 0.72) {
            el.style.borderRadius = "50%";
        } else if (shapeRoll > 0.45) {
            el.style.borderRadius = "2px";
        } else {
            el.style.clipPath = "polygon(50% 0%, 65% 35%, 100% 50%, 65% 65%, 50% 100%, 35% 65%, 0% 50%, 35% 35%)";
        }

        confettiStage.appendChild(el);

        activeConfetti.push({
            el,
            x: originX,
            y: originY,
            vx,
            vy,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 14,
            tiltAngle: Math.random() * Math.PI * 2,
            tiltSpeed: 0.08 + Math.random() * 0.12,
            gravity: 0.22 + Math.random() * 0.14,
            drag: 0.988,
            opacity: 1
        });
    }

    function stepConfetti() {
        const nextParticles = [];
        const maxY = window.innerHeight + 60;

        for (const p of activeConfetti) {
            p.vx *= p.drag;
            p.vy = p.vy * p.drag + p.gravity;
            p.x += p.vx + Math.sin(p.tiltAngle) * 0.9;
            p.y += p.vy;
            p.rotation += p.rotationSpeed;
            p.tiltAngle += p.tiltSpeed;

            if (p.y > window.innerHeight * 0.85) {
                p.opacity = Math.max(0, p.opacity - 0.025);
            }

            if (p.y < maxY && p.opacity > 0.02) {
                const scaleY = Math.cos(p.tiltAngle);
                p.el.style.opacity = p.opacity.toFixed(2);
                p.el.style.transform =
                    `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) ` +
                    `rotate(${p.rotation.toFixed(1)}deg) scaleY(${scaleY.toFixed(2)})`;
                nextParticles.push(p);
            } else {
                p.el.remove();
            }
        }

        activeConfetti = nextParticles;
        if (activeConfetti.length > 0) {
            confettiFrameId = requestAnimationFrame(stepConfetti);
        } else {
            confettiFrameId = null;
        }
    }

    function startConfettiLoop() {
        if (!confettiFrameId) {
            confettiFrameId = requestAnimationFrame(stepConfetti);
        }
    }

    function triggerPopperAnimation(popperEl) {
        if (!popperEl) return;
        popperEl.classList.remove("is-firing");
        // Force reflow so rapid clicks replay cleanly
        void popperEl.offsetWidth;
        popperEl.classList.add("is-firing");
    }

    function launchPartyCelebration() {
        triggerPopperAnimation(popperLeft);
        triggerPopperAnimation(popperRight);

        const width = window.innerWidth;
        const height = window.innerHeight;
        const isSmallScreen = width < 640;
        const cannonCount = isSmallScreen ? 34 : 52;
        const rainCount = isSmallScreen ? 40 : 70;

        // Left party popper cannon burst
        for (let i = 0; i < cannonCount; i++) {
            const speed = 10 + Math.random() * 14;
            const angle = -Math.PI * (0.18 + Math.random() * 0.34);
            createConfettiParticle(
                44,
                height - 54,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed
            );
        }

        // Right party popper cannon burst
        for (let i = 0; i < cannonCount; i++) {
            const speed = 10 + Math.random() * 14;
            const angle = -Math.PI * (0.48 + Math.random() * 0.34);
            createConfettiParticle(
                width - 44,
                height - 54,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed
            );
        }

        // Top-of-screen confetti shower
        for (let i = 0; i < rainCount; i++) {
            createConfettiParticle(
                Math.random() * width,
                -20 - Math.random() * 180,
                (Math.random() - 0.5) * 4,
                2 + Math.random() * 4
            );
        }

        startConfettiLoop();
    }

    // ======================================================================
    // 6. Birthday Cake Candles ("Make a Wish")
    // ======================================================================
    function handleMakeWish() {
        if (!birthdayCake || !wishResult) return;

        const alreadyBlownOut = birthdayCake.classList.contains("is-blown-out");
        if (!alreadyBlownOut) {
            birthdayCake.classList.add("is-blown-out");
            wishResult.textContent = WISH_MESSAGE;
            wishResult.classList.add("is-visible");
            wishBtn.querySelector(".btn-text").textContent = "Wish Granted! ✨";

            // Gentle golden sparkle confetti around the cake
            const cx = window.innerWidth * 0.5;
            const cy = window.innerHeight * 0.45;
            for (let i = 0; i < 36; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 4 + Math.random() * 8;
                createConfettiParticle(
                    cx,
                    cy,
                    Math.cos(angle) * speed,
                    Math.sin(angle) * speed - 4
                );
            }
            startConfettiLoop();
        }
    }

    // ======================================================================
    // 7. Special Birthday Message Typewriter
    // ======================================================================
    function startTypewriter() {
        if (hasTypedMessage || !typewriterText) return;
        hasTypedMessage = true;

        clearInterval(typewriterTimerId);
        typewriterText.textContent = "";
        typewriterCursor.classList.remove("is-finished");

        let index = 0;
        typewriterTimerId = setInterval(() => {
            typewriterText.textContent += SPECIAL_MESSAGE.charAt(index);
            index += 1;
            if (index >= SPECIAL_MESSAGE.length) {
                clearInterval(typewriterTimerId);
                typewriterTimerId = null;
                typewriterCursor.classList.add("is-finished");
            }
        }, 32);
    }

    // ======================================================================
    // 8. Final Section Fireworks Visual Effects
    // ======================================================================
    function launchFireworkBurst() {
        if (!fireworksStage) return;

        const originX = 12 + Math.random() * 76;
        const originY = 14 + Math.random() * 54;
        const baseColor =
            CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];

        const cluster = document.createElement("div");
        cluster.style.position = "absolute";
        cluster.style.left = `${originX}%`;
        cluster.style.top = `${originY}%`;

        const core = document.createElement("span");
        core.className = "firework-core";
        core.style.setProperty("--fw-color", baseColor);
        cluster.appendChild(core);

        const sparkCount = 22;
        for (let i = 0; i < sparkCount; i++) {
            const spark = document.createElement("span");
            spark.className = "firework-spark";

            const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.2;
            const radius = 55 + Math.random() * 95;
            const duration = 1.0 + Math.random() * 0.55;

            spark.style.background =
                i % 3 === 0
                    ? "#fff6cc"
                    : CONFETTI_COLORS[(i + Math.floor(Math.random() * 3)) % CONFETTI_COLORS.length];
            spark.style.boxShadow = `0 0 10px ${baseColor}`;
            spark.style.setProperty("--fw-x", `${(Math.cos(angle) * radius).toFixed(1)}px`);
            spark.style.setProperty("--fw-y", `${(Math.sin(angle) * radius).toFixed(1)}px`);
            spark.style.setProperty("--fw-duration", `${duration.toFixed(2)}s`);

            cluster.appendChild(spark);
        }

        fireworksStage.appendChild(cluster);
        setTimeout(() => cluster.remove(), 1700);
    }

    function setFireworksActive(active) {
        if (active && !fireworksIntervalId) {
            launchFireworkBurst();
            setTimeout(launchFireworkBurst, 350);
            fireworksIntervalId = setInterval(() => {
                if (isFinaleVisible) {
                    launchFireworkBurst();
                }
            }, 1150);
        } else if (!active && fireworksIntervalId) {
            clearInterval(fireworksIntervalId);
            fireworksIntervalId = null;
        }
    }

    // ======================================================================
    // 9. Scroll-Triggered Reveals, Nav Highlight & Section Balloons
    // ======================================================================
    function initScrollObservers() {
        const revealObserver = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                    }
                }
            },
            { threshold: 0.16 }
        );

        document.querySelectorAll(".reveal-on-scroll").forEach((el) => {
            revealObserver.observe(el);
        });

        const sectionObserver = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    const id = entry.target.id;

                    if (entry.isIntersecting) {
                        // Highlight active nav pill
                        navLinks.forEach((link) => {
                            link.classList.toggle(
                                "active",
                                link.getAttribute("href") === `#${id}`
                            );
                        });

                        // Release bonus balloons on first scroll into section
                        const burstCount = parseInt(
                            entry.target.dataset.balloonBurst || "0",
                            10
                        );
                        if (burstCount > 0 && !triggeredBalloonSections.has(id)) {
                            triggeredBalloonSections.add(id);
                            spawnBalloonCluster(burstCount);
                        }

                        // Trigger typewriter in Message Section
                        if (entry.target === messageSection) {
                            startTypewriter();
                        }
                    }

                    // Toggle fireworks while Finale is visible
                    if (entry.target === finaleSection) {
                        isFinaleVisible = entry.isIntersecting;
                        setFireworksActive(isFinaleVisible);
                    }
                }
            },
            { threshold: 0.2 }
        );

        sections.forEach((sec) => sectionObserver.observe(sec));
    }

    // ======================================================================
    // 10. Replay Celebration Reset
    // ======================================================================
    function replayCelebration() {
        // Reset candles
        if (birthdayCake) {
            birthdayCake.classList.remove("is-blown-out");
        }
        if (wishResult) {
            wishResult.textContent = "";
            wishResult.classList.remove("is-visible");
        }
        if (wishBtn) {
            wishBtn.querySelector(".btn-text").textContent = "Make a Wish ✨";
        }

        // Reset typewriter so it types again when scrolled back
        clearInterval(typewriterTimerId);
        typewriterTimerId = null;
        hasTypedMessage = false;
        if (typewriterText) {
            typewriterText.textContent = "";
        }
        if (typewriterCursor) {
            typewriterCursor.classList.remove("is-finished");
        }

        // Allow section balloon bursts again
        triggeredBalloonSections.clear();

        // Reset hero surprise button text
        if (surpriseBtn) {
            surpriseBtn.querySelector(".btn-text").textContent = "Click for Surprise 🎉";
        }

        // Smooth scroll back to top and fire celebration
        window.scrollTo({ top: 0, behavior: "smooth" });
        setTimeout(() => {
            launchPartyCelebration();
            spawnBalloonCluster(6);
        }, 650);
    }

    // ======================================================================
    // Event Listeners & Initialization
    // ======================================================================
    function initEvents() {
        if (surpriseBtn) {
            surpriseBtn.addEventListener("click", () => {
                launchPartyCelebration();
                spawnBalloonCluster(4);
                surpriseBtn.querySelector(".btn-text").textContent = "Celebrate Again! 🎊";
                if (surpriseHint) {
                    surpriseHint.textContent = "Woohoo! Click again anytime for more confetti!";
                }
            });
        }

        if (wishBtn) {
            wishBtn.addEventListener("click", handleMakeWish);
        }

        if (replayBtn) {
            replayBtn.addEventListener("click", replayCelebration);
        }
    }

    function init() {
        initBirthdayName();
        populateStarLayer("stars-far", 55, 1.5, 3);
        populateStarLayer("stars-mid", 38, 2.2, 4.2);
        populateStarLayer("stars-near", 22, 3, 5.5);
        initParallax();
        initBalloons();
        initScrollObservers();
        initEvents();
    }

    document.addEventListener("DOMContentLoaded", init);
})();
