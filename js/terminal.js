
// ========================================
// INTERACTIVE DEVELOPER TERMINAL
// ========================================

function initializeDeveloperTerminal() {

    const output = document.getElementById(
        "terminal-output"
    );

    const form = document.getElementById(
        "terminal-form"
    );

    const input = document.getElementById(
        "terminal-input"
    );

    const quickCommands = document.getElementById(
        "terminal-quick-commands"
    );

    if (!output || !form || !input || !quickCommands) {
        return;
    }

    // ========================================
    // TERMINAL STATE
    // ========================================

    const history = [];

    let historyIndex = 0;

    const maxHistory = 50;

    const maxOutputLines = 150;

    // ========================================
    // SAFE OUTPUT RENDERING
    // ========================================

    function appendOutput(text, className) {

        const line = document.createElement("div");

        line.className = className;

        // Treat all output as plain text.
        // Do not interpret input as HTML.

        line.textContent = text;

        output.appendChild(line);

        while (
            output.childElementCount > maxOutputLines
        ) {
            output.firstElementChild.remove();
        }

        output.scrollTop = output.scrollHeight;
    }

    // ========================================
    // READ EXISTING PORTFOLIO CONTENT
    // ========================================

    function getSkills() {

        const groups = document.querySelectorAll(
            "#skills .skill-group"
        );

        return Array.from(groups).map((group) => {

            const title =
                group.querySelector("h4")
                    ?.textContent.trim();

            const tags = Array.from(
                group.querySelectorAll(".skill-tags span")
            ).map((tag) => tag.textContent.trim());

            return `${title}: ${tags.join(", ")}`;

        }).join("\n\n");
    }

    function getProjects() {

        const projects = document.querySelectorAll(
            "#projects .engineering-project"
        );

        return Array.from(projects).map((project) => {

            const title =
                project.querySelector("h3")
                    ?.textContent.trim();

            const status =
                project.querySelector(".project-status")
                    ?.textContent.trim();

            return `[${status || "PROJECT"}] ${title}`;

        }).join("\n");
    }

    function getExperience() {

        const roles = document.querySelectorAll(
            "#experience .timeline-card"
        );

        return Array.from(roles).map((role) => {

            const title =
                role.querySelector("h3")
                    ?.textContent.trim();

            const company =
                role.querySelector(".timeline-company")
                    ?.textContent.trim();

            const date =
                role.querySelector(".timeline-date")
                    ?.textContent.trim();

            return `${title}\n${company}\n${date}`;

        }).join("\n\n");
    }

    function getEducation() {

        const education = document.querySelector(
            "#education .timeline-card"
        );

        if (!education) {
            return "Education information unavailable.";
        }

        const title =
            education.querySelector("h3")
                ?.textContent.trim();

        const university =
            education.querySelector(".timeline-company")
                ?.textContent.trim();

        return `${title}\n${university}`;
    }

    // ========================================
    // AVAILABLE COMMANDS
    // ========================================

    const commands = {

        help: () => [

            "AVAILABLE COMMANDS",
            "",
            "help        Show available commands",
            "whoami      Professional identity",
            "about       Professional introduction",
            "skills      Technical skills",
            "projects    Engineering projects",
            "experience  Professional background",
            "education   Academic qualifications",
            "stack       Technologies used",
            "contact     Contact information",
            "history     Recent commands",
            "clear       Clear terminal output",
            "",
            "NAVIGATION COMMANDS",
            "",
            "go about",
            "go skills",
            "go projects",
            "go experience",
            "go education",
            "go contact",
            "go process",
            "",
            "Use the Up and Down arrow keys",
            "to browse your command history."

        ].join("\n"),

        whoami: () => [

            "Kimani Andrew Munn",
            "Systems Analyst",
            "Aspiring Software Engineer"

        ].join("\n"),

        about: () => {

            return document.querySelector(
                "#about .about-introduction"
            )?.textContent.trim().replace(/\s+/g, " ")
                || "Professional introduction unavailable.";
        },

        skills: () => getSkills()
            || "Skills unavailable.",

        projects: () => getProjects()
            || "Projects unavailable.",

        experience: () => getExperience()
            || "Experience unavailable.",

        education: () => getEducation(),

        stack: () => [

            "CORE TECHNOLOGY STACK",
            "",
            "Programming:",
            "Python, Java, JavaScript, TypeScript, SQL",
            "",
            "Frontend:",
            "React, Next.js, HTML5, CSS3, Tailwind CSS",
            "",
            "Backend:",
            "Node.js, Express.js, REST APIs",
            "",
            "Databases:",
            "PostgreSQL, Supabase, MySQL",
            "",
            "Enterprise Systems:",
            "Sage 300, Power BI",
            "",
            "Cloud:",
            "GCP, AWS, Vercel, Docker",
            "",
            "Security:",
            "Upstash Redis, Zod, HMAC-SHA256",
            "",
            "Development:",
            "Git, GitHub, VS Code, Postman",
            "",
            "Currently Exploring:",
            "n8n, OpenAI API, AI Agents"

        ].join("\n"),

        contact: () => [

            "CONTACT INFORMATION",
            "",
            "Email: Munnandrew@gmail.com",
            "GitHub: github.com/kimani-19",
            "LinkedIn: linkedin.com/in/kimani-munn/",
            "",
            "Type 'go contact' to open the contact section."

        ].join("\n"),

        history: () => {

            return history.map(
                (command, index) =>
                    `${index + 1}  ${command}`
            ).join("\n");
        }

    };

    // ========================================
    // ALLOWED NAVIGATION DESTINATIONS
    // ========================================

    const destinations = new Map([

        ["about", "about"],

        ["skills", "skills"],

        ["projects", "projects"],

        ["experience", "experience"],

        ["education", "education"],

        ["contact", "contact"],

        ["process", "engineering-process"],

        ["cloud", "cloud"],

        ["terminal", "terminal"]

    ]);

    function navigateToSection(destination) {

        const sectionId =
            destinations.get(destination);

        const section = sectionId
            ? document.getElementById(sectionId)
            : null;

        if (!section) {

            appendOutput(
                "Unknown destination. Type 'help'.",
                "terminal-error"
            );

            return;
        }

        appendOutput(
            `Navigating to ${destination}...`,
            "terminal-response"
        );

        window.location.hash = sectionId;

        section.setAttribute("tabindex", "-1");

        section.focus({
            preventScroll: true
        });
    }

    // ========================================
    // COMMAND EXECUTION
    // ========================================

    function executeCommand(rawCommand) {

        const original = rawCommand.trim();

        if (!original) return;

        if (original.length > 120) return;

        const command = original.toLowerCase();

        // Store command history

        history.push(original);

        if (history.length > maxHistory) {

            history.shift();
        }

        historyIndex = history.length;

        // Clear the terminal output

        if (command === "clear") {

            output.replaceChildren();

            return;
        }

        appendOutput(
            `kimani@portfolio:~$ ${original}`,
            "terminal-command-entry"
        );

        // Process navigation commands

        if (command.startsWith("go ")) {

            const destination =
                command.slice(3).trim();

            navigateToSection(destination);

            return;
        }

        // Execute recognized portfolio commands only

        if (
            Object.prototype.hasOwnProperty.call(
                commands,
                command
            )
        ) {

            appendOutput(
                commands[command](),
                "terminal-response"
            );

        } else {

            appendOutput(
                `Command not recognized: ${original}\nType 'help' for available commands.`,
                "terminal-error"
            );
        }
    }

    // ========================================
    // HANDLE COMMAND SUBMISSION
    // ========================================

    form.addEventListener("submit", (event) => {

        event.preventDefault();

        const value = input.value;

        input.value = "";

        executeCommand(value);

    });

    // ========================================
    // QUICK COMMAND BUTTONS
    // ========================================

    quickCommands.querySelectorAll(
        "[data-command]"
    ).forEach((button) => {

        button.addEventListener("click", () => {

            executeCommand(button.dataset.command);

        });
    });

    // ========================================
    // KEYBOARD COMMAND HISTORY
    // ========================================

    input.addEventListener("keydown", (event) => {

        if (event.key === "ArrowUp") {

            event.preventDefault();

            if (historyIndex > 0) {

                historyIndex--;

                input.value =
                    history[historyIndex];
            }

        } else if (event.key === "ArrowDown") {

            event.preventDefault();

            if (historyIndex < history.length) {

                historyIndex++;
            }

            input.value =
                history[historyIndex] || "";

        } else if (event.key === "Escape") {

            input.value = "";

            historyIndex = history.length;
        }
    });

    // Enable controls when JavaScript is ready

    form.hidden = false;

    quickCommands.hidden = false;
}

initializeDeveloperTerminal();
