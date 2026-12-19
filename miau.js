"use strict";

(() => {
    const konami = [
        "ArrowUp", "ArrowUp",
        "ArrowDown", "ArrowDown",
        "ArrowLeft", "ArrowRight",
        "ArrowLeft", "ArrowRight",
        "KeyB", "KeyA"
    ];

    let progress = 0;
    let game = null;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const language = document.documentElement.lang;
    const dismissLabel = {
        en: "Dismiss kitten",
        es: "Despedir al gatito",
        de: "Kätzchen verabschieden"
    }[language] || "Dismiss kitten";

    function spawnKitten() {
        const cat = document.createElement("canvas");

        cat.width = 32;
        cat.height = 32;
        cat.className = "miau-digital-cat";
        cat.setAttribute("aria-hidden", "true");

        const button = document.createElement("button");

        button.type = "button";
        button.className = "miau-dismiss";
        button.textContent = dismissLabel;

        document.body.append(cat, button);

        const ctx = cat.getContext("2d");

        let x = 70;
        let y = Math.max(40, window.innerHeight - 100);
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let direction = 1;
        let dodges = 0;
        let frame = 0;
        let guardUntil = 0;
        let previousTime = performance.now();

        const clamp = (value, min, max) =>
            Math.max(min, Math.min(max, value));

        function placeButton(left, top) {
            const maxX = Math.max(
                8, window.innerWidth - button.offsetWidth - 8
            );

            const maxY = Math.max(
                8, window.innerHeight - button.offsetHeight - 8
            );

            button.style.left =
                clamp(left, 8, maxX) + "px";

            button.style.top =
                clamp(top, 8, maxY) + "px";
        }

        function initialPosition() {
            placeButton(
                window.innerWidth - button.offsetWidth - 24,
                window.innerHeight - button.offsetHeight - 24
            );
        }

        initialPosition();

        // Draw our animated pixel-art kitten.
        function draw(time, walking) {
            ctx.clearRect(0, 0, 32, 32);

            ctx.save();

            if (direction < 0) {
                ctx.translate(32, 0);
                ctx.scale(-1, 1);
            }

            const pixel = (color, px, py, w, h) => {
                ctx.fillStyle = color;
                ctx.fillRect(px, py, w, h);
            };

            const fur = "#e9a152";
            const outline = "#573a32";
            const cream = "#ffe6bd";

            const step = walking
                ? Math.floor(time / 110) % 2
                : 0;

            const tail = Math.floor(time / 180) % 2;

            // Tail
            pixel(outline, 2, 10 - tail, 3, 10);
            pixel(fur, 3, 11 - tail, 2, 8);
            pixel(outline, 4, 17, 5, 3);

            // Body
            pixel(outline, 7, 15, 17, 12);
            pixel(fur, 8, 16, 15, 10);
            pixel("#c37d3e", 10, 16, 2, 5);
            pixel("#c37d3e", 15, 16, 2, 5);

            // Head and ears
            pixel(outline, 18, 6, 12, 14);
            pixel(outline, 18, 3, 4, 7);
            pixel(outline, 26, 3, 4, 7);

            pixel(fur, 19, 7, 10, 12);
            pixel("#ef9ba6", 19, 4, 2, 4);
            pixel("#ef9ba6", 27, 4, 2, 4);

            // Face
            pixel(cream, 23, 14, 6, 5);
            pixel("#28212d", 21, 11, 2, 2);
            pixel("#28212d", 27, 11, 2, 2);
            pixel("#c47283", 26, 15, 2, 2);

            // Paws
            pixel(outline, 9, 25, 4, 4 + step);
            pixel(outline, 20, 25, 4, 5 - step);
            pixel(cream, 10, 27 + step, 4, 2);
            pixel(cream, 21, 28 - step, 4, 2);

            ctx.restore();
        }

        function onPointerMove(event) {
            mouseX = event.clientX;
            mouseY = event.clientY;

            if (
                reducedMotion ||
                event.pointerType !== "mouse" ||
                dodges >= 3 ||
                document.activeElement === button
            ) return;

            const rect = button.getBoundingClientRect();

            const bx = rect.left + rect.width / 2;
            const by = rect.top + rect.height / 2;

            if (Math.hypot(mouseX - bx, mouseY - by) < 85) {
                dodges++;
                guardUntil = performance.now() + 800;

                // Send the button away from the approaching cursor.
                const left = mouseX < window.innerWidth / 2
                    ? window.innerWidth - rect.width - 24
                    : 24;

                const top = mouseY < window.innerHeight / 2
                    ? window.innerHeight - rect.height - 24
                    : 100;

                placeButton(left, top);
            }
        }

        function animate(time) {
            const dt = Math.min(
                (time - previousTime) / 1000, 0.05
            );

            previousTime = time;

            let targetX = mouseX;
            let targetY = mouseY;

            // Guard the dismissal button.
            if (time < guardUntil) {
                const rect = button.getBoundingClientRect();

                targetX = rect.left + rect.width / 2;
                targetY = rect.top - 35;
            }

            const dx = targetX - x;
            const dy = targetY - y;
            const distance = Math.hypot(dx, dy);

            const pouncing = distance < 140 && distance > 22;
            const walking = distance > 22;

            if (walking) {
                const speed = pouncing ? 340 : 130;
                const movement = Math.min(distance - 22, speed * dt);

                x += dx / distance * movement;
                y += dy / distance * movement;
            }

            if (Math.abs(dx) > 2) {
                direction = dx > 0 ? 1 : -1;
            }

            x = clamp(x, 32, Math.max(32, window.innerWidth - 32));
            y = clamp(y, 32, Math.max(32, window.innerHeight - 32));

            const bounce = pouncing
                ? Math.abs(Math.sin(time / 100)) * 10
                : 0;

            cat.style.transform =
                `translate(${x - 32}px, ${y - 32 - bounce}px)`;

            draw(time, walking);

            frame = requestAnimationFrame(animate);
        }

        function dismiss() {
            cancelAnimationFrame(frame);

            window.removeEventListener(
                "pointermove", onPointerMove
            );

            window.removeEventListener(
                "resize", initialPosition
            );

            cat.remove();
            button.remove();

            game = null;
        }

        button.addEventListener("click", dismiss);

        window.addEventListener(
            "resize", initialPosition
        );

        if (reducedMotion) {
            cat.style.transform =
                `translate(${x - 32}px, ${y - 32}px)`;

            draw(0, false);
        } else {
            window.addEventListener(
                "pointermove", onPointerMove
            );

            frame = requestAnimationFrame(animate);
        }

        game = { dismiss };
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && game) {
            game.dismiss();
            return;
        }

        if (
            event.repeat ||
            event.ctrlKey ||
            event.altKey ||
            event.metaKey ||
            event.target.closest?.(
                "input, textarea, select, [contenteditable]"
            ) ||
            document.querySelector(".modal.show")
        ) {
            progress = 0;
            return;
        }

        if (event.code === konami[progress]) {
            progress++;

            if (progress === konami.length) {
                progress = 0;

                if (game) {
                    game.dismiss();
                } else {
                    spawnKitten();
                }
            }
        } else {
            progress = event.code === konami[0] ? 1 : 0;
        }
    });
})();
