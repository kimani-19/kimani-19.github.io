
// ========================================
// SCROLL-TRIGGERED SECTION ANIMATIONS
// ========================================

function initializeRevealAnimations() {

    const sections = document.querySelectorAll(
        ".fade-in"
    );

    if (!sections.length) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    // Keep content visible if animations are disabled
    if (
        reducedMotion.matches ||
        !("IntersectionObserver" in window)
    ) {
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("show");

                    // Stop observing completed animations
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0,
            rootMargin: "0px 0px -40px 0px"
        }
    );

    sections.forEach((section) => {

        // Leave initially visible content unchanged
        if (
            section.getBoundingClientRect().top <
            window.innerHeight
        ) {
            return;
        }

        section.classList.add("reveal-pending");

        observer.observe(section);
    });
}

initializeRevealAnimations();
