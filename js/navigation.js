
// ========================================
// RESPONSIVE MOBILE NAVIGATION
// ========================================

function initializeNavigation() {
    const navbar = document.querySelector(".navbar");
    const toggle = document.querySelector(".nav-toggle");

    const navigation = document.getElementById(
        "primary-navigation"
    );

    if (!navbar || !toggle || !navigation) return;

    navbar.classList.add("nav-enhanced");

    function setMenuState(isOpen) {
        navigation.classList.toggle("is-open", isOpen);

        toggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        toggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );
    }

    toggle.addEventListener("click", () => {
        const isOpen =
            toggle.getAttribute("aria-expanded") === "true";

        setMenuState(!isOpen);
    });

    // Close the menu after selecting a navigation link
    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            setMenuState(false);
        });
    });

    // Allow keyboard users to close the menu
    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            toggle.getAttribute("aria-expanded") === "true"
        ) {
            setMenuState(false);
            toggle.focus();
        }
    });

    // Reset the menu when switching to desktop
    const desktop = window.matchMedia(
        "(min-width: 921px)"
    );

    desktop.addEventListener("change", (event) => {
        if (event.matches) {
            setMenuState(false);
        }
    });
}

initializeNavigation();
