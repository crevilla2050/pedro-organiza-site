(() => {
  "use strict";
  const messages = {
    en: { sending: "Sending…", success: "Your message has been sent. We will be in touch.", invalid: "Please check the form fields.", verification_failed: "Verification failed. Please try again.", rate_limited: "Too many attempts. Please try again later.", unavailable: "The form is temporarily unavailable. Please try again or email us directly." },
    es: { sending: "Enviando…", success: "Tu mensaje se ha enviado. Nos pondremos en contacto contigo.", invalid: "Revisa los campos del formulario.", verification_failed: "La verificación falló. Inténtalo de nuevo.", rate_limited: "Demasiados intentos. Inténtalo más tarde.", unavailable: "El formulario no está disponible temporalmente. Inténtalo de nuevo o escríbenos por correo." },
    de: { sending: "Wird gesendet…", success: "Deine Nachricht wurde gesendet. Wir melden uns bei dir.", invalid: "Bitte überprüfe die Formularfelder.", verification_failed: "Die Überprüfung ist fehlgeschlagen. Bitte versuche es erneut.", rate_limited: "Zu viele Versuche. Bitte versuche es später erneut.", unavailable: "Das Formular ist vorübergehend nicht verfügbar. Bitte versuche es erneut oder schreib uns direkt per E-Mail." }
  };
  const forms = document.querySelectorAll("[data-contact-form]");
  if (!document.querySelector('script[src*="freevisitorcounters.com"]')) {
    const footer = document.querySelector("footer");
    const link = document.createElement("a");
    link.href = "https://www.versicherungen.at/auslandsversicherung-rechner/";
    link.textContent = "Versicherung Auslandsaufenthalt";
    const auth = document.createElement("script");
    auth.src = "https://www.freevisitorcounters.com/auth.php?id=0bc63eac602191db654a90feae80c645b3a716ae";
    auth.async = false;
    const counter = document.createElement("script");
    counter.src = "https://www.freevisitorcounters.com/en/home/counter/1762222/t/0";
    counter.async = false;
    (footer || document.body).append(link, auth, counter);
  }
  if (!forms.length) return;
  const lang = () => messages[document.documentElement.lang.slice(0, 2)] || messages.en;
  const timeout = (promise, ms) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))]);
  let apiPromise;
  function loadApi() {
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
      script.async = true;
      script.onload = () => {
        if (!window.grecaptcha) return reject(new Error("unavailable"));
        window.grecaptcha.ready(() => resolve(window.grecaptcha));
      };
      script.onerror = () => reject(new Error("unavailable"));
      document.head.appendChild(script);
    }).catch(error => { apiPromise = null; throw error; });
    return apiPromise;
  }
  for (const form of forms) {
    const status = form.querySelector("[data-contact-status]");
    const button = form.querySelector('button[type="submit"]');
    const widget = document.createElement("div");
    widget.className = "contact-captcha";
    button.before(widget);
    let sending = false;
    let api, widgetId;
    async function initialize() {
      const response = await timeout(fetch("/api/contact/config", { cache: "no-store" }), 10000);
      if (!response.ok) throw new Error("unavailable");
      const config = await response.json();
      if (config.action !== "CONTACT_SUBMIT" || !/^[A-Za-z0-9_-]{20,100}$/.test(config.site_key)) throw new Error("unavailable");
      api = await timeout(loadApi(), 15000);
      widgetId = api.render(widget, { sitekey: config.site_key, theme: "dark",
        "expired-callback": () => { status.textContent = lang().verification_failed; },
        "error-callback": () => { status.textContent = lang().unavailable; }
      });
    }
    let initialization = initialize().catch(() => { status.textContent = lang().unavailable; });
    button.disabled = false;
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (sending || !form.reportValidity()) return;
      sending = true;
      button.disabled = true;
      status.textContent = lang().sending;
      try {
        await initialization;
        if (widgetId === undefined) {
          widget.replaceChildren();
          initialization = initialize();
          await initialization;
        }
        const token = api.getResponse(widgetId);
        if (!token) throw new Error("verification_failed");
        const payload = Object.fromEntries(["name", "email", "subject", "message", "website"].map(key => [key, form.elements[key].value.trim()]));
        payload.captcha_token = token;
        const response = await timeout(fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }), 20000);
        let result = {};
        try { result = await response.json(); } catch { /* generic failure */ }
        if (!response.ok || result.ok !== true) throw new Error(result.code || "unavailable");
        form.reset();
        status.textContent = lang().success;
      } catch (error) {
        status.textContent = lang()[error.message] || lang().unavailable;
      } finally {
        if (api && widgetId !== undefined) api.reset(widgetId);
        button.disabled = false;
        sending = false;
      }
    });
  }
})();
