// English text is the canonical fallback in index.html.
// To add a language, add its dictionary and an entry here.
const languages = {
    en: { label: "EN", name: "English", contact: "contact.html", pricing: "pricing.html" },
    es: { label: "ES", name: "Español", contact: "contact-es.html", pricing: "pricing-es.html",
          load: () => import("./es.js") },
    de: { label: "DE", name: "Deutsch", contact: "contact-de.html", pricing: "pricing-de.html",
          load: () => import("./de.js") },
};

function languageURL(code) {
    const url = new URL("index.html", window.location.href);
    if (code !== "en") url.searchParams.set("lang", code);
    url.hash = window.location.hash;
    return url.href;
}

function updateNavigation(code) {
    document.querySelectorAll('[data-i18n="demo_open"]').forEach(link => {
        const url = new URL(link.href);
        url.hash = new URLSearchParams({ lang: code }).toString();
        link.href = url.href;
    });

    const nav = document.querySelector("nav.languages");

    if (nav) {
        nav.querySelectorAll("[data-language]").forEach(link => link.remove());

        for (const [lang, config] of Object.entries(languages)) {
            const link = document.createElement("a");
            link.href = languageURL(lang);
            link.lang = lang;
            link.hreflang = lang;
            link.dataset.language = lang;
            link.textContent = config.label;
            link.setAttribute("aria-label", config.name);

            if (lang === code) link.setAttribute("aria-current", "page");

            nav.appendChild(link);
        }
    }

    document.querySelectorAll("[data-home-link]").forEach(link => {
        const url = new URL(languageURL(code));
        url.hash = "";
        link.href = url.href;
    });

    document.querySelectorAll("[data-contact-link]").forEach(link => {
        link.href = languages[code].contact || "#contact";
    });

    document.querySelectorAll("[data-pricing-link]").forEach(link => {
        link.href = languages[code].pricing || "pricing.html";
    });
}

function translate(dictionary) {
    const value = key => Object.hasOwn(dictionary, key) &&
        typeof dictionary[key] === "string" && dictionary[key].trim()
        ? dictionary[key] : undefined;

    document.querySelectorAll("[data-i18n]").forEach(element => {
        const text = value(element.dataset.i18n);
        if (text !== undefined) element.textContent = text;
    });

    // Preserve the two line breaks and the gradient span in the hero heading.
    document.querySelectorAll("[data-i18n-lines]").forEach(element => {
        const keys = element.dataset.i18nLines.split(/\s+/);
        const nodes = [...element.childNodes].filter(node =>
            node.nodeType === Node.TEXT_NODE && node.nodeValue.trim());

        keys.forEach((key, index) => {
            const text = value(key);
            if (text !== undefined && nodes[index]) nodes[index].nodeValue = text;
        });
    });

    for (const attribute of ["alt", "placeholder", "aria-label", "content"]) {
        document.querySelectorAll("[data-i18n-" + attribute + "]")
            .forEach(element => {
                const key = element.getAttribute("data-i18n-" + attribute);
                const text = value(key);
                if (text !== undefined) element.setAttribute(attribute, text);
            });
    }
}

async function initialize() {
    const requested = new URLSearchParams(window.location.search)
        .get("lang")?.toLowerCase() || "en";
    let code = Object.hasOwn(languages, requested) ? requested : "en";

    try {
        if (languages[code].load) {
            const { default: dictionary } = await languages[code].load();
            translate(dictionary);
        }
    } catch (error) {
        console.warn("Language unavailable; using English.", error);
        code = "en";
    }

    document.documentElement.lang = code;
    updateNavigation(code);
}

try {
    await initialize();
} finally {
    // The existing script reads document.lang when initialized.
    // Load it only after selecting the language; no modification of Miau.
    await import("../miau.min.js");
}
