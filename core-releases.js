(function () {
    "use strict";

    const releasesUrl = new URL("core-releases.php", document.baseURI).href;
    const copy = {
        en: {
            releases: "Latest releases",
            releasesDescription: "Published from the Pedro Organiza Core GitHub repository.",
            loading: "Loading releases…",
            unavailable: "Release updates are temporarily unavailable.",
            empty: "No releases have been published yet.",
            allReleases: "View all releases",
            notes: "View release notes",
        },
        es: {
            releases: "Últimas versiones",
            releasesDescription: "Publicadas desde el repositorio de Pedro Organiza Core en GitHub.",
            loading: "Cargando versiones…",
            unavailable: "Las actualizaciones de versiones no están disponibles temporalmente.",
            empty: "Aún no se han publicado versiones.",
            allReleases: "Ver todas las versiones",
            notes: "Ver notas de la versión",
        },
        de: {
            releases: "Neueste Veröffentlichungen",
            releasesDescription: "Veröffentlicht im GitHub-Repository von Pedro Organiza Core.",
            loading: "Veröffentlichungen werden geladen…",
            unavailable: "Veröffentlichungsupdates sind vorübergehend nicht verfügbar.",
            empty: "Es wurden noch keine Veröffentlichungen publiziert.",
            allReleases: "Alle Veröffentlichungen ansehen",
            notes: "Versionshinweise ansehen",
        },
    };

    function formatDate(value) {
        return new Intl.DateTimeFormat(document.documentElement.lang || "en", {
            year: "numeric",
            month: "short",
            day: "numeric",
        }).format(new Date(value));
    }

    function releaseSummary(body) {
        const text = (body || "")
            .replace(/\s+/g, " ")
            .trim();

        return text.length > 160 ? `${text.slice(0, 157)}…` : text;
    }

    function renderRelease(release, labels) {
        const link = document.createElement("a");
        const title = document.createElement("span");
        const name = document.createElement("span");
        const icon = document.createElement("i");
        const date = document.createElement("time");
        const summary = document.createElement("span");

        link.className = "release-item";
        link.href = release.html_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        title.className = "release-item-title";
        name.textContent = release.name || release.tag_name;
        icon.textContent = "↗";
        icon.setAttribute("aria-hidden", "true");
        title.append(name, icon);

        date.dateTime = release.published_at;
        date.textContent = formatDate(release.published_at);

        summary.className = "release-item-summary";
        summary.textContent = releaseSummary(release.body) || labels.notes;

        link.append(title, date, summary);
        return link;
    }

    async function loadReleases(releasesContainer, labels) {
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 8000);

        try {
            const response = await fetch(releasesUrl, {
                headers: { Accept: "application/vnd.github+json" },
                signal: controller.signal,
            });

            if (!response.ok) {
                throw new Error(`GitHub returned ${response.status}`);
            }

            const payload = await response.json();
            if (!Array.isArray(payload.releases)) throw new Error("Invalid feed");
            const releases = payload.releases.filter(r =>
                r && !r.draft && typeof r.html_url === "string" &&
                r.html_url.startsWith("https://github.com/crevilla2050/pedro-organiza/releases/tag/") &&
                Number.isFinite(Date.parse(r.published_at))
            ).slice(0, 3);

            releasesContainer.replaceChildren();

            if (!releases.length) {
                const empty = document.createElement("p");
                empty.className = "updates-status";
                empty.textContent = labels.empty;
                releasesContainer.append(empty);
                return;
            }

            releases.forEach((release) => {
                releasesContainer.append(renderRelease(release, labels));
            });
        } catch (error) {
            releasesContainer.replaceChildren();
            const fallback = document.createElement("p");
            fallback.className = "updates-status";
            fallback.textContent = labels.unavailable;
            releasesContainer.append(fallback);
        } finally {
            window.clearTimeout(timeout);
        }
    }

    class PedroReleases extends HTMLElement {
        connectedCallback() {
            this.watch = new MutationObserver(() => this.render());
            this.watch.observe(document.documentElement, {attributes:true, attributeFilter:["lang"]});
            this.render();
        }
        disconnectedCallback() { this.watch.disconnect(); }
        render() {
            const labels = copy[document.documentElement.lang.split("-")[0]] || copy.en;
            this.innerHTML = `
                <section aria-labelledby="core-release-heading">
                    <div class="release-head">
                        <h2 id="core-release-heading">${labels.releases}</h2>
                        <a href="https://github.com/crevilla2050/pedro-organiza/releases">${labels.allReleases} ↗</a>
                    </div>
                    <p>${labels.releasesDescription}</p>
                    <div class="release-list" aria-live="polite">
                        <p class="updates-status">${labels.loading}</p>
                    </div>
                </section>`;
            loadReleases(this.querySelector(".release-list"), labels);
        }
    }
    customElements.define("pedro-releases", PedroReleases);
}());
