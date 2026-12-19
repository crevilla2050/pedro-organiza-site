"use strict";

document.addEventListener("DOMContentLoaded", () => {

    // Screenshot viewer
    const modalElement = document.getElementById("screenshotModal");
    const modalImage = document.getElementById("screenshotImage");
    const modalTitle = document.getElementById("screenshotTitle");

    if (modalElement && modalImage && modalTitle && window.bootstrap) {
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
        let activeLink = null;

        document.querySelectorAll(
            ".hero-workstation a, .product-card > a"
        ).forEach(link => {
            const image = link.querySelector("img");

            if (!image) return;

            link.addEventListener("click", event => {
                if (
                    event.ctrlKey || event.metaKey ||
                    event.shiftKey || event.altKey
                ) return;

                event.preventDefault();

                activeLink = link;
                modalImage.src = link.href;
                modalImage.alt = image.alt;
                modalTitle.textContent = image.alt;

                modal.show();
            });
        });

        modalElement.addEventListener("hidden.bs.modal", () => {
            modalImage.removeAttribute("src");
            activeLink?.focus();
            activeLink = null;
        });
    }

    // Scroll animations
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!reducedMotion && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("reveal-in");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12
        });

        document.querySelectorAll(
            ".product-card, .module-card, .edition-card"
        ).forEach(element => observer.observe(element));
    }

});
