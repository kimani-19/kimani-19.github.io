
// ========================================
// INTERACTIVE ENGINEERING DOMINO EFFECT
// ========================================

function initializeDominoEffect() {

    const panel = document.getElementById(
        "engineering-domino"
    );

    const track = document.getElementById(
        "domino-track"
    );

    const replayButton = document.getElementById(
        "domino-replay"
    );

    if (!panel || !track || !replayButton) return;

    const steps = track.querySelectorAll(
        ".domino-step"
    );

    const stageNumber = document.getElementById(
        "domino-stage-number"
    );

    const stageTitle = document.getElementById(
        "domino-stage-title"
    );

    const stageDescription = document.getElementById(
        "domino-stage-description"
    );

    const stageTools = document.getElementById(
        "domino-stage-tools"
    );

    if (
        !steps.length ||
        !stageNumber ||
        !stageTitle ||
        !stageDescription ||
        !stageTools
    ) {
        return;
    }

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let observer = null;

    // ========================================
    // SELECT AN ENGINEERING STAGE
    // ========================================

    function selectStage(step) {

        steps.forEach((item) => {

            const isSelected = item === step;

            item.classList.toggle(
                "active",
                isSelected
            );

            item.setAttribute(
                "aria-pressed",
                String(isSelected)
            );
        });

        stageNumber.textContent =
            `STAGE ${step.dataset.stage} / 06`;

        stageTitle.textContent =
            step.dataset.title;

        stageDescription.textContent =
            step.dataset.description;

        stageTools.textContent =
            step.dataset.tools;
    }

    // ========================================
    // TRIGGER THE CHAIN REACTION
    // ========================================

    function playDominoEffect() {

        // Stop automatic playback after first trigger

        if (observer) {
            observer.disconnect();
        }

        // Respect accessibility preferences

        if (reducedMotion.matches) {

            track.classList.remove("is-playing");

            return;
        }

        // Reset the animation

        track.classList.remove("is-playing");

        // Force the browser to apply the reset

        void track.offsetWidth;

        // Restart the animation

        track.classList.add("is-playing");
    }

    // ========================================
    // STAGE INTERACTION
    // ========================================

    steps.forEach((step) => {

        step.disabled = false;

        step.addEventListener("click", () => {

            selectStage(step);

        });

    });

    // ========================================
    // MANUAL REPLAY
    // ========================================

    replayButton.hidden = false;

    replayButton.addEventListener("click", () => {

        playDominoEffect();

    });

    // ========================================
    // AUTOMATIC SCROLL TRIGGER
    // ========================================

    if (
        !reducedMotion.matches &&
        "IntersectionObserver" in window
    ) {

        observer = new IntersectionObserver(
            (entries) => {

                entries.forEach((entry) => {

                    if (entry.isIntersecting) {

                        playDominoEffect();

                    }

                });

            },
            {
                threshold: 0.30
            }
        );

        observer.observe(track);
    }

    // ========================================
    // HANDLE ACCESSIBILITY PREFERENCE CHANGES
    // ========================================

    reducedMotion.addEventListener(
        "change",
        (event) => {

            if (event.matches) {

                track.classList.remove(
                    "is-playing"
                );

            }

        }
    );
}

initializeDominoEffect();
