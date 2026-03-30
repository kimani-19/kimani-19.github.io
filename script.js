// FADE-IN ANIMATION
const elements = document.querySelectorAll(".fade-in");

function revealOnScroll() {
    elements.forEach(el => {
        const position = el.getBoundingClientRect().top;
        if (position < window.innerHeight - 100) {
            el.classList.add("show");
        }
    });
}

window.addEventListener("scroll", revealOnScroll, { passive: true });
window.addEventListener("load", revealOnScroll);

// Header welcome popup
window.addEventListener("load", () => {
    const welcomePop = document.getElementById("welcome-pop");
    if (!welcomePop) return;

    let hideTimer = null;

    requestAnimationFrame(() => {
        welcomePop.classList.add("show");
    });

    hideTimer = window.setTimeout(() => {
        welcomePop.classList.remove("show");
    }, 3000);

    welcomePop.addEventListener("click", () => {
        welcomePop.classList.remove("show");
        if (hideTimer) window.clearTimeout(hideTimer);
    });
});

// GitHub hover preview (API-based; avoids iframe restrictions)
(function initGithubPreview() {
    const triggers = document.querySelectorAll('[data-github-preview]');
    if (!triggers.length) return;

    const cache = new Map();
    const inFlight = new Map();

    function escapeHtml(str) {
        return String(str)
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#39;');
    }

    function usernameFromUrl(url) {
        try {
            const u = new URL(url);
            if (!/github\.com$/i.test(u.hostname)) return null;
            const parts = u.pathname.split('/').filter(Boolean);
            if (!parts.length) return null;
            const name = parts[0];
            if (name.toLowerCase() === 'features') return null;
            return name;
        } catch {
            return null;
        }
    }

    function renderLoading(bodyEl) {
        bodyEl.textContent = 'Loading GitHub profile…';
    }

    function renderError(bodyEl, msg) {
        bodyEl.textContent = msg;
    }

    function render(bodyEl, data) {
        const bio = data.user.bio ? escapeHtml(data.user.bio) : 'No bio provided.';
        const name = escapeHtml(data.user.name || data.user.login);
        const login = escapeHtml(data.user.login);
        const followers = Number.isFinite(data.user.followers) ? data.user.followers : 0;
        const following = Number.isFinite(data.user.following) ? data.user.following : 0;
        const repoCount = Number.isFinite(data.user.public_repos) ? data.user.public_repos : 0;

        const reposHtml = data.repos
            .map((r) => {
                const repoName = escapeHtml(r.name);
                const repoUrl = escapeHtml(r.html_url);
                const desc = r.description ? escapeHtml(r.description) : '';
                const descHtml = desc ? `<div class="github-preview-repo-desc">${desc}</div>` : '';
                return `
                    <div class="github-preview-repo">
                        <a class="github-preview-repo-name" href="${repoUrl}" target="_blank" rel="noreferrer noopener">${repoName}</a>
                        ${descHtml}
                    </div>
                `;
            })
            .join('');

        bodyEl.innerHTML = `
            <div class="github-preview-profile">
                <img class="github-preview-avatar" src="${escapeHtml(data.user.avatar_url)}" alt="${login} avatar" loading="lazy" />
                <div>
                    <div class="github-preview-name">${name}</div>
                    <div class="github-preview-meta">@${login} • ${repoCount} repos • ${followers} followers • ${following} following</div>
                </div>
            </div>
            <div class="github-preview-bio">${bio}</div>
            <div class="github-preview-repos">${reposHtml || '<div class="github-preview-empty">No public repos found.</div>'}</div>
        `;
    }

    async function fetchGithub(username) {
        const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
            headers: { Accept: 'application/vnd.github+json' },
        });
        if (!userRes.ok) {
            if (userRes.status === 404) throw new Error('GitHub user not found.');
            throw new Error('Unable to load GitHub profile right now.');
        }
        const user = await userRes.json();

        const repoRes = await fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=6&sort=updated`,
            { headers: { Accept: 'application/vnd.github+json' } }
        );
        if (!repoRes.ok) throw new Error('Unable to load repos right now.');
        const repos = await repoRes.json();

        const filtered = Array.isArray(repos)
            ? repos
                    .filter((r) => r && !r.fork)
                    .slice(0, 4)
            : [];

        return { user, repos: filtered };
    }

    async function ensureLoaded(trigger) {
        const url = trigger.getAttribute('data-github-preview') || '';
        const username = usernameFromUrl(url);
        const popover = trigger.querySelector('.github-preview');
        const body = popover ? popover.querySelector('.github-preview-body') : null;
        if (!popover || !body) return;

        if (!username) {
            renderError(body, 'Invalid GitHub URL.');
            return;
        }

        if (cache.has(username)) {
            render(body, cache.get(username));
            return;
        }

        if (inFlight.has(username)) return;

        renderLoading(body);

        const p = fetchGithub(username)
            .then((data) => {
                cache.set(username, data);
                render(body, data);
            })
            .catch((err) => {
                renderError(body, err && err.message ? err.message : 'Unable to load GitHub preview.');
            })
            .finally(() => {
                inFlight.delete(username);
            });

        inFlight.set(username, p);
    }

    for (const trigger of triggers) {
        const onIntent = () => ensureLoaded(trigger);
        trigger.addEventListener('mouseenter', onIntent, { passive: true });
        trigger.addEventListener('focusin', onIntent);
        trigger.addEventListener('touchstart', onIntent, { passive: true });
    }
})();

// RESUME HOVER PREVIEW (lazy-loaded)
document.querySelectorAll("[data-resume-preview]").forEach((trigger) => {
    const iframe = trigger.querySelector("iframe");
    const src = trigger.getAttribute("data-resume-preview");
    if (!iframe || !src) return;

    let loaded = false;
    const load = () => {
        if (loaded) return;
        iframe.src = src;
        loaded = true;
    };

    trigger.addEventListener("mouseenter", load);
    trigger.addEventListener("focusin", load);
});

// SMOOTH SCROLL
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function(e) {
        e.preventDefault();
        document.querySelector(this.getAttribute("href"))
            .scrollIntoView({ behavior: "smooth" });
    });
});