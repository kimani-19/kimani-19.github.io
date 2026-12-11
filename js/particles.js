
// ========================================
// GLOBAL CONNECTED PARTICLE NETWORK
// ========================================

function initializeParticleNetwork() {

    const canvas = document.getElementById(
        "particle-network"
    );

    const background = document.getElementById(
        "ambient-background"
    );

    if (!canvas || !background) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    // ========================================
    // CONFIGURATION
    // ========================================

    const settings = {
        desktopParticles: 75,
        mobileParticles: 25,

        connectionDistance: 145,
        mouseDistance: 175,

        movementSpeed: 18,

        particleOpacity: 0.80,
        connectionOpacity: 0.38,

        targetFPS: 30
    };

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let particles = [];

    let width = 0;
    let height = 0;

    let animationFrame = null;
    let previousTime = null;

    const mouse = {
        x: null,
        y: null
    };

    // ========================================
    // GENERATE PARTICLES
    // ========================================

    function createParticles() {

        const mobile = width <= 768;

        const maximum = mobile
            ? settings.mobileParticles
            : settings.desktopParticles;

        const count = Math.min(
            maximum,
            Math.max(
                12,
                Math.round(width * height / 18000)
            )
        );

        particles = Array.from(
            { length: count },

            () => ({
                x: Math.random() * width,
                y: Math.random() * height,

                radius: 0.8 + Math.random() * 1.8,

                velocityX:
                    (Math.random() - 0.5)
                    * settings.movementSpeed,

                velocityY:
                    (Math.random() - 0.5)
                    * settings.movementSpeed
            })
        );
    }

    // ========================================
    // RESPONSIVE CANVAS
    // ========================================

    function resizeCanvas() {

        const bounds =
            canvas.getBoundingClientRect();

        width = bounds.width;
        height = bounds.height;

        if (!width || !height) return;

        const pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            1.5
        );

        canvas.width =
            Math.round(width * pixelRatio);

        canvas.height =
            Math.round(height * pixelRatio);

        ctx.setTransform(
            pixelRatio, 0, 0,
            pixelRatio, 0, 0
        );

        createParticles();

        renderNetwork();
    }

    // ========================================
    // UPDATE PARTICLE POSITIONS
    // ========================================

    function updateParticles(deltaTime) {

        particles.forEach((particle) => {

            particle.x +=
                particle.velocityX * deltaTime;

            particle.y +=
                particle.velocityY * deltaTime;

            // Reappear on the opposite side

            if (particle.x < 0) {
                particle.x = width;
            }

            if (particle.x > width) {
                particle.x = 0;
            }

            if (particle.y < 0) {
                particle.y = height;
            }

            if (particle.y > height) {
                particle.y = 0;
            }
        });
    }

    // ========================================
    // DRAW CONNECTIONS BETWEEN PARTICLES
    // ========================================

    function drawConnections() {

        const distanceLimit = width <= 768

            ? 95

            : settings.connectionDistance;

        for (let i = 0; i < particles.length; i++) {

            for (
                let j = i + 1;
                j < particles.length;
                j++
            ) {

                const first = particles[i];
                const second = particles[j];

                const dx = first.x - second.x;
                const dy = first.y - second.y;

                const distanceSquared =
                    dx * dx + dy * dy;

                if (
                    distanceSquared <
                    distanceLimit * distanceLimit
                ) {

                    const distance =
                        Math.sqrt(distanceSquared);

                    const opacity =
                        settings.connectionOpacity
                        * (1 - distance / distanceLimit);

                    ctx.strokeStyle =
                        `rgba(96, 165, 250, ${opacity})`;

                    ctx.lineWidth = 0.8;

                    ctx.beginPath();

                    ctx.moveTo(first.x, first.y);

                    ctx.lineTo(second.x, second.y);

                    ctx.stroke();
                }
            }
        }
    }

    // ========================================
    // MOUSE-RESPONSIVE CONNECTIONS
    // ========================================

    function drawMouseConnections() {

        if (
            mouse.x === null ||
            mouse.y === null ||
            !canAnimate()
        ) {
            return;
        }

        particles.forEach((particle) => {

            const distance = Math.hypot(
                particle.x - mouse.x,
                particle.y - mouse.y
            );

            if (distance < settings.mouseDistance) {

                const opacity =
                    0.60 * (
                        1 -
                        distance / settings.mouseDistance
                    );

                ctx.strokeStyle =
                    `rgba(103, 232, 249, ${opacity})`;

                ctx.lineWidth = 1;

                ctx.beginPath();

                ctx.moveTo(
                    particle.x,
                    particle.y
                );

                ctx.lineTo(
                    mouse.x,
                    mouse.y
                );

                ctx.stroke();
            }
        });
    }

    // ========================================
    // DRAW INDIVIDUAL PARTICLES
    // ========================================

    function drawParticles() {

        ctx.fillStyle =
            `rgba(125, 211, 252, ${settings.particleOpacity})`;

        particles.forEach((particle) => {

            ctx.beginPath();

            ctx.arc(
                particle.x,
                particle.y,
                particle.radius,
                0,
                Math.PI * 2
            );

            ctx.fill();
        });
    }

    // ========================================
    // RENDER COMPLETE NETWORK
    // ========================================

    function renderNetwork() {

        ctx.clearRect(
            0, 0, width, height
        );

        drawConnections();

        drawMouseConnections();

        drawParticles();
    }

    // ========================================
    // ANIMATION STATE
    // ========================================

    function canAnimate() {

        return (
            !document.hidden &&
            !reducedMotion.matches &&

            background.classList.contains(
                "motion-enabled"
            ) &&

            !background.classList.contains(
                "motion-paused"
            )
        );
    }

    // ========================================
    // ANIMATION LOOP
    // ========================================

    function animate(currentTime) {

        animationFrame = null;

        if (!canAnimate()) {

            previousTime = null;

            return;
        }

        if (previousTime === null) {
            previousTime = currentTime;
        }

        const elapsed =
            currentTime - previousTime;

        const frameInterval =
            1000 / settings.targetFPS;

        if (elapsed >= frameInterval) {

            const deltaTime = Math.min(
                elapsed / 1000,
                0.10
            );

            previousTime = currentTime;

            updateParticles(deltaTime);

            renderNetwork();
        }

        animationFrame =
            requestAnimationFrame(animate);
    }

    // ========================================
    // SYNCHRONIZE ANIMATION CONTROLS
    // ========================================

    function synchronizeAnimation() {

        if (animationFrame !== null) {

            cancelAnimationFrame(animationFrame);

            animationFrame = null;
        }

        previousTime = null;

        renderNetwork();

        if (canAnimate()) {

            animationFrame =
                requestAnimationFrame(animate);
        }
    }

    // ========================================
    // POINTER INTERACTION
    // ========================================

    window.addEventListener(
        "pointermove",

        (event) => {

            if (event.pointerType !== "mouse") {
                return;
            }

            const bounds =
                canvas.getBoundingClientRect();

            mouse.x = event.clientX - bounds.left;
            mouse.y = event.clientY - bounds.top;
        },

        { passive: true }
    );

    function resetMouse() {

        mouse.x = null;
        mouse.y = null;
    }

    window.addEventListener(
        "pointerout",

        (event) => {

            if (!event.relatedTarget) {
                resetMouse();
            }
        }
    );

    window.addEventListener(
        "blur",
        resetMouse
    );

    // ========================================
    // PERFORMANCE AND ACCESSIBILITY
    // ========================================

    window.addEventListener(
        "resize",
        resizeCanvas
    );

    document.addEventListener(
        "visibilitychange",
        synchronizeAnimation
    );

    reducedMotion.addEventListener(
        "change",
        synchronizeAnimation
    );

    background.addEventListener(
        "ambientmotionchange",
        synchronizeAnimation
    );

    // ========================================
    // INITIALIZE
    // ========================================

    resizeCanvas();

    synchronizeAnimation();
}

initializeParticleNetwork();
