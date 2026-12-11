
// ========================================
// INTERACTIVE PROJECT FILTERING
// ========================================

function initializeProjectFilters() {

    const section = document.getElementById("projects");

    if (!section) return;

    const filterContainer = section.querySelector(
        ".project-filters"
    );

    const filterButtons = section.querySelectorAll(
        "[data-filter]"
    );

    const projects = section.querySelectorAll(
        ".engineering-project"
    );

    const projectCount = document.getElementById(
        "project-count"
    );

    if (
        !filterContainer ||
        !filterButtons.length ||
        !projects.length
    ) {
        return;
    }

    // Display projects matching the selected category

    function filterProjects(category) {

        let visibleCount = 0;

        projects.forEach((project) => {

            const categories = (
                project.dataset.category || ""
            ).split(/\s+/);

            const matches =
                category === "all" ||
                categories.includes(category);

            project.hidden = !matches;

            if (matches) {
                visibleCount++;
            }
        });

        // Update the visible project count

        if (projectCount) {

            const label =
                visibleCount === 1 ? "project" : "projects";

            projectCount.textContent =
                `Showing ${visibleCount} ${label}`;
        }
    }

    // Update the selected filter button

    function selectFilter(button) {

        filterButtons.forEach((item) => {

            const isSelected = item === button;

            item.classList.toggle(
                "active",
                isSelected
            );

            item.setAttribute(
                "aria-pressed",
                String(isSelected)
            );
        });

        filterProjects(button.dataset.filter);
    }

    // Attach event listeners

    filterButtons.forEach((button) => {

        button.addEventListener("click", () => {

            selectFilter(button);

        });
    });

    // Display filters only when JavaScript is available

    filterContainer.hidden = false;

    // Initialize the project list

    filterProjects("all");
}

initializeProjectFilters();
