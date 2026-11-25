// Общие функции: мобильное меню.
(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        const toggle = document.getElementById("menuToggle");
        const nav = document.getElementById("mainNav");
        if (!toggle || !nav) return;

        toggle.addEventListener("click", function () {
            const isOpen = nav.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
            toggle.textContent = isOpen ? "✕" : "☰";
        });

        // Закрываем меню при переходе по ссылке (удобно на телефоне)
        nav.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                nav.classList.remove("is-open");
                toggle.setAttribute("aria-expanded", "false");
                toggle.textContent = "☰";
            });
        });
    });
})();