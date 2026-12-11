
// ========================================
// INTERACTIVE TECHNOLOGY NETWORK
// ========================================

function initializeTechnologyNetwork() {
    const network = document.getElementById(
        "technology-network"
    );

    if (!network) return;

    const nodes = network.querySelectorAll(".tech-node");

    const title = document.getElementById(
        "network-tech-title"
    );

    const description = document.getElementById(
        "network-tech-description"
    );

    if (!title || !description) return;

    // Update the selected technology
    function selectTechnology(node) {
        nodes.forEach((item) => {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });

        node.classList.add("active");
        node.setAttribute("aria-pressed", "true");

        title.textContent = node.dataset.tech;
        description.textContent = node.dataset.description;
    }

    // Support mouse, keyboard and touchscreen interaction
    nodes.forEach((node) => {
        node.addEventListener("mouseenter", () => {
            selectTechnology(node);
        });

        node.addEventListener("focus", () => {
            selectTechnology(node);
        });

        node.addEventListener("click", () => {
            selectTechnology(node);
        });
    });

    // Respect user animation preferences
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    // Mouse-responsive background lighting
    network.addEventListener("pointermove", (event) => {
        if (reducedMotion.matches) return;
        if (event.pointerType === "touch") return;

        const bounds = network.getBoundingClientRect();

        const x =
            ((event.clientX - bounds.left) / bounds.width) * 100;

        const y =
            ((event.clientY - bounds.top) / bounds.height) * 100;

        network.style.setProperty("--pointer-x", `${x}%`);
        network.style.setProperty("--pointer-y", `${y}%`);
    });

    // Reset lighting when the pointer leaves
    network.addEventListener("pointerleave", () => {
        network.style.setProperty("--pointer-x", "50%");
        network.style.setProperty("--pointer-y", "50%");
    });
}

initializeTechnologyNetwork();
