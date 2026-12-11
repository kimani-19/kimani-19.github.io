
// ========================================
// ANIMATED PROFESSIONAL ACHIEVEMENTS
// ========================================

function initializeCounters() {

    const section = document.getElementById(
        "achievements"
    );

    if (!section) return;

    const counters = section.querySelectorAll(
        "[data-counter]"
    );

    if (!counters.length) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const duration = 1600;

    // Display the final values without animation
    function displayFinalValues() {

        counters.forEach((counter) => {
            counter.textContent =
                counter.dataset.counter;
        });
    }

    // Animate numerical achievements
    function animateCounters() {

        if (reducedMotion.matches) {
            displayFinalValues();
            return;
        }

        const startTime = performance.now();

        counters.forEach((counter) => {
            counter.textContent = "0";
        });

        function update(currentTime) {

            if (reducedMotion.matches) {
                displayFinalValues();
                return;
            }

            const elapsed = currentTime - startTime;

            const progress = Math.min(
                elapsed / duration,
                1
            );

            // Ease-out animation
            const easedProgress =
                1 - Math.pow(1 - progress, 3);

            counters.forEach((counter) => {

                const target = Number(
                    counter.dataset.counter
                );

                const currentValue = Math.round(
                    target * easedProgress
                );

                counter.textContent = currentValue;
            });

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                displayFinalValues();
            }
        }

        requestAnimationFrame(update);
    }

    // Accessibility and browser fallback
    if (
        reducedMotion.matches ||
        !("IntersectionObserver" in window)
    ) {
        displayFinalValues();
        return;
    }

    // Start animation when the section becomes visible
    const observer = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    observer.disconnect();

                    animateCounters();
                }
            });
        },
        {
            threshold: 0.15
        }
    );

    observer.observe(section);
}

initializeCounters();
