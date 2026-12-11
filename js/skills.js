
// ========================================
// INTERACTIVE TECHNOLOGY ECOSYSTEM
// ========================================

function initializeTechnologySkills() {

    const section = document.getElementById("skills");

    if (!section) return;

    const filters = section.querySelector(".skills-filters");

    const buttons = Array.from(
        section.querySelectorAll("[data-skill-filter]")
    );

    const groups = Array.from(
        section.querySelectorAll("[data-skill-category]")
    );

    const categoryTitle = document.getElementById(
        "skills-category-title"
    );

    const skillsCount = document.getElementById(
        "skills-count"
    );

    if (!filters || !buttons.length || !groups.length) {
        return;
    }

    // ========================================
    // CANVAS AND ANIMATION STATE
    // ========================================

    const canvas = document.getElementById(
        "technology-sphere"
    );

    const panel = document.getElementById(
        "sphere-panel"
    );

    const pauseButton = document.getElementById(
        "sphere-pause"
    );

    const leftButton = document.getElementById(
        "sphere-left"
    );

    const rightButton = document.getElementById(
        "sphere-right"
    );

    const layout = section.querySelector(".skills-layout");

    const ctx = canvas?.getContext("2d");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let points = [];

    let width = 0;
    let height = 0;

    let angle = 0.4;
    let rotationSpeed = 0.30;

    let animationFrame = null;
    let previousTime = null;

    let paused = false;
    let isVisible = !("IntersectionObserver" in window);

    // ========================================
    // FIBONACCI SPHERE ALGORITHM
    // ========================================

    function createSpherePoints(technologies) {

        const total = technologies.length;

        const goldenAngle =
            Math.PI * (3 - Math.sqrt(5));

        return technologies.map((technology, index) => {

            const y =
                1 - (2 * (index + 0.5)) / total;

            const radius =
                Math.sqrt(1 - y * y);

            const theta =
                goldenAngle * index;

            return {
                label: technology,

                x: Math.cos(theta) * radius,
                y: y,
                z: Math.sin(theta) * radius
            };
        });
    }

    // ========================================
    // RESPONSIVE CANVAS
    // ========================================

    function resizeCanvas() {

        if (!ctx || !canvas) return;

        const bounds = canvas.getBoundingClientRect();

        width = bounds.width;
        height = bounds.height;

        if (!width || !height) return;

        const pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvas.width = Math.round(width * pixelRatio);

        canvas.height = Math.round(height * pixelRatio);

        ctx.setTransform(
            pixelRatio, 0, 0,
            pixelRatio, 0, 0
        );

        renderSphere();
    }

    // ========================================
    // ROTATE THREE-DIMENSIONAL COORDINATES
    // ========================================

    function rotatePoint(point) {

        const cosine = Math.cos(angle);
        const sine = Math.sin(angle);

        const x =
            point.x * cosine - point.z * sine;

        const z =
            point.x * sine + point.z * cosine;

        // Apply a slight vertical tilt

        const tilt = 0.18;

        const y =
            point.y * Math.cos(tilt)
            - z * Math.sin(tilt);

        const depth =
            point.y * Math.sin(tilt)
            + z * Math.cos(tilt);

        return {
            label: point.label,
            x: x,
            y: y,
            z: depth
        };
    }

    // ========================================
    // RENDER THE TECHNOLOGY SPHERE
    // ========================================

    function renderSphere() {

        if (!ctx || !width || !height) return;

        ctx.clearRect(0, 0, width, height);

        const centerX = width / 2;
        const centerY = height / 2;

        const radius = Math.min(
            width * 0.35,
            height * 0.37
        );

        // Background glow

        const glow = ctx.createRadialGradient(
            centerX,
            centerY,
            5,
            centerX,
            centerY,
            radius * 1.35
        );

        glow.addColorStop(
            0,
            "rgba(37, 99, 235, 0.15)"
        );

        glow.addColorStop(
            1,
            "rgba(37, 99, 235, 0)"
        );

        ctx.fillStyle = glow;

        ctx.beginPath();

        ctx.arc(
            centerX,
            centerY,
            radius * 1.35,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // Sphere outline

        ctx.strokeStyle =
            "rgba(96, 165, 250, 0.22)";

        ctx.lineWidth = 1;

        ctx.beginPath();

        ctx.arc(
            centerX,
            centerY,
            radius,
            0,
            Math.PI * 2
        );

        ctx.stroke();

        // Horizontal orbital lines

        ctx.beginPath();

        ctx.ellipse(
            centerX,
            centerY,
            radius,
            radius * 0.32,
            0,
            0,
            Math.PI * 2
        );

        ctx.stroke();

        // Vertical orbital lines

        ctx.beginPath();

        ctx.ellipse(
            centerX,
            centerY,
            radius * 0.42,
            radius,
            angle * 0.25,
            0,
            Math.PI * 2
        );

        ctx.stroke();

        // Rotate and project all technology points

        const projected = points.map((point) => {

            const rotated = rotatePoint(point);

            const scale =
                1 + rotated.z * 0.12;

            return {
                ...rotated,

                screenX:
                    centerX
                    + rotated.x * radius * scale,

                screenY:
                    centerY
                    + rotated.y * radius * scale
            };
        });

        // Draw connections between nearby points

        for (let i = 0; i < projected.length; i++) {

            for (
                let j = i + 1;
                j < projected.length;
                j++
            ) {

                const first = projected[i];
                const second = projected[j];

                const distance = Math.hypot(
                    first.x - second.x,
                    first.y - second.y,
                    first.z - second.z
                );

                if (distance < 0.85) {

                    ctx.strokeStyle =
                        "rgba(96, 165, 250, 0.13)";

                    ctx.beginPath();

                    ctx.moveTo(
                        first.screenX,
                        first.screenY
                    );

                    ctx.lineTo(
                        second.screenX,
                        second.screenY
                    );

                    ctx.stroke();
                }
            }
        }

        // Draw distant points first

        projected.sort((a, b) => a.z - b.z);

        projected.forEach((point) => {

            const opacity =
                0.25 + 0.75 * (point.z + 1) / 2;

            ctx.globalAlpha = opacity;

            ctx.fillStyle = "#67e8f9";

            ctx.beginPath();

            ctx.arc(
                point.screenX,
                point.screenY,
                point.z > 0 ? 3 : 2,
                0,
                Math.PI * 2
            );

            ctx.fill();
        });

        ctx.globalAlpha = 1;

        // Draw front-facing labels first.
        // Prevent excessive text overlap.

        const occupiedLabels = [];

        projected
            .slice()
            .sort((a, b) => b.z - a.z)
            .forEach((point) => {

                if (point.z < -0.25) return;

                const fontSize =
                    Math.round(11 + point.z * 2);

                ctx.font =
                    `600 ${fontSize}px system-ui`;

                const maxLabelWidth = width - 20;

                const labelWidth = Math.min(
                    ctx.measureText(point.label).width,
                    maxLabelWidth
                );

                const x = Math.max(
                    labelWidth / 2 + 10,

                    Math.min(
                        width - labelWidth / 2 - 10,
                        point.screenX
                    )
                );

                const y = point.screenY - 10;

                const box = {
                    left: x - labelWidth / 2 - 4,
                    right: x + labelWidth / 2 + 4,
                    top: y - fontSize - 4,
                    bottom: y + 4
                };

                const overlaps = occupiedLabels.some(
                    (existing) =>

                        box.left < existing.right &&
                        box.right > existing.left &&
                        box.top < existing.bottom &&
                        box.bottom > existing.top
                );

                if (overlaps) return;

                occupiedLabels.push(box);

                ctx.fillStyle =
                    point.z > 0.3
                        ? "#e0f2fe"
                        : "#93c5fd";

                ctx.textAlign = "center";

                ctx.fillText(
                    point.label,
                    x,
                    y,
                    maxLabelWidth
                );
            });
    }

    // ========================================
    // ANIMATION LOOP
    // ========================================

    function canAnimate() {

        return Boolean(
            ctx &&
            !paused &&
            !reducedMotion.matches &&
            isVisible &&
            !document.hidden
        );
    }

    function animate(currentTime) {

        animationFrame = null;

        if (!canAnimate()) {

            previousTime = null;

            return;
        }

        if (previousTime === null) {

            previousTime = currentTime;
        }

        const delta = Math.min(
            (currentTime - previousTime) / 1000,
            0.05
        );

        previousTime = currentTime;

        angle += rotationSpeed * delta;

        renderSphere();

        animationFrame =
            requestAnimationFrame(animate);
    }

    function synchronizeAnimation() {

        if (animationFrame !== null) {

            cancelAnimationFrame(animationFrame);

            animationFrame = null;
        }

        previousTime = null;

        if (pauseButton) {

            pauseButton.hidden =
                reducedMotion.matches;

            pauseButton.textContent =
                paused
                    ? "Resume Rotation"
                    : "Pause Rotation";
        }

        renderSphere();

        if (canAnimate()) {

            animationFrame =
                requestAnimationFrame(animate);
        }
    }

    // ========================================
    // FILTER TECHNICAL SKILLS
    // ========================================

    function selectCategory(category, title) {

        const visibleGroups = [];

        groups.forEach((group) => {

            const matches =
                category === "all" ||
                group.dataset.skillCategory === category;

            group.hidden = !matches;

            if (matches) {

                visibleGroups.push(group);
            }
        });

        buttons.forEach((button) => {

            const selected =
                button.dataset.skillFilter === category;

            button.classList.toggle(
                "active",
                selected
            );

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );
        });

        const allTechnologies =
            visibleGroups.flatMap((group) =>

                Array.from(
                    group.querySelectorAll(
                        ".skill-tags span"
                    )
                ).map((tag) => tag.textContent.trim())
            );

        const uniqueTechnologies = [
            ...new Set(allTechnologies)
        ];

        // Display selected highlights in the sphere.
        // The complete list remains in the directory.

        const sphereTechnologies =
            category === "all"

                ? visibleGroups.flatMap((group) =>

                    Array.from(
                        group.querySelectorAll(
                            ".skill-tags span"
                        )
                    )

                    .slice(0, 2)

                    .map((tag) => tag.textContent.trim())
                )

                : uniqueTechnologies;

        points = createSpherePoints(
            [...new Set(sphereTechnologies)]
        );

        angle = 0.4;

        if (categoryTitle) {

            categoryTitle.textContent = title;
        }

        if (skillsCount) {

            skillsCount.textContent =
                `Showing ${uniqueTechnologies.length} skills and technologies`;
        }

        renderSphere();
    }

    // ========================================
    // CATEGORY BUTTON EVENTS
    // ========================================

    buttons.forEach((button) => {

        button.addEventListener("click", () => {

            selectCategory(
                button.dataset.skillFilter,
                button.textContent.trim()
            );
        });
    });

    filters.hidden = false;

    selectCategory("all", "All Technologies");

    // Keep the skills directory functional
    // even if Canvas is unavailable.

    if (
        !ctx ||
        !panel ||
        !layout ||
        !pauseButton ||
        !leftButton ||
        !rightButton
    ) {
        return;
    }

    panel.hidden = false;

    layout.classList.add("sphere-enabled");

    // ========================================
    // MOUSE INTERACTION
    // ========================================

    canvas.addEventListener("pointermove", (event) => {

        if (reducedMotion.matches || paused) return;

        if (event.pointerType === "touch") return;

        const bounds =
            canvas.getBoundingClientRect();

        if (!bounds.width) return;

        const position =
            (event.clientX - bounds.left)
            / bounds.width;

        rotationSpeed =
            (position - 0.5) * 2.2;
    });

    canvas.addEventListener("pointerleave", () => {

        rotationSpeed = 0.30;
    });

    // ========================================
    // MANUAL ROTATION CONTROLS
    // ========================================

    pauseButton.addEventListener("click", () => {

        paused = !paused;

        synchronizeAnimation();
    });

    leftButton.addEventListener("click", () => {

        angle -= Math.PI / 6;

        renderSphere();
    });

    rightButton.addEventListener("click", () => {

        angle += Math.PI / 6;

        renderSphere();
    });

    // ========================================
    // PERFORMANCE OPTIMIZATION
    // ========================================

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(
            (entries) => {

                isVisible = entries.some(
                    (entry) => entry.isIntersecting
                );

                synchronizeAnimation();
            }
        );

        observer.observe(canvas);
    }

    if ("ResizeObserver" in window) {

        const resizeObserver =
            new ResizeObserver(resizeCanvas);

        resizeObserver.observe(canvas);

    } else {

        window.addEventListener(
            "resize",
            resizeCanvas
        );
    }

    document.addEventListener(
        "visibilitychange",
        synchronizeAnimation
    );

    reducedMotion.addEventListener(
        "change",
        synchronizeAnimation
    );

    resizeCanvas();

    synchronizeAnimation();
}

initializeTechnologySkills();
