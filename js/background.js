
// ========================================
// AMBIENT BACKGROUND CONTROLLER
// ========================================

function initializeAmbientBackground() {

    const background = document.getElementById(
        "ambient-background"
    );

    const toggle = document.getElementById(
        "background-toggle"
    );

    if (!background || !toggle) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let paused = false;

function updateAnimationState() {

    const motionAllowed =
        !reducedMotion.matches;

    background.classList.toggle(
        "motion-enabled",
        motionAllowed
    );

    background.classList.toggle(
        "motion-paused",
        paused || document.hidden
    );

    toggle.hidden = !motionAllowed;

    toggle.textContent = paused

        ? "Resume Background Animation"

        : "Pause Background Animation";

    // Notify the particle network

    background.dispatchEvent(
        new Event("ambientmotionchange")
    );
}
    // Allow the visitor to pause the animation

    toggle.addEventListener("click", () => {

        paused = !paused;

        updateAnimationState();
    });

    // Pause movement when the browser tab is hidden

    document.addEventListener(
        "visibilitychange",
        updateAnimationState
    );

    // Respond to accessibility preference changes

    reducedMotion.addEventListener(
        "change",
        updateAnimationState
    );

    // Initialize the background

    updateAnimationState();
}

initializeAmbientBackground();
