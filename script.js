document.addEventListener("DOMContentLoaded", () => {
    // Actualizar año actual en el footer
    const yearSpan = document.getElementById("current-year");
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // Efecto interactivo de navegación activa según scroll
    const sections = document.querySelectorAll("section");
    const navLinks = document.querySelectorAll(".nav-links a");

    // Menú móvil
    const toggle = document.querySelector(".nav-toggle");
    if (toggle) {
        const setMenu = (open) => toggle.setAttribute("aria-expanded", String(open));
        const isOpen = () => toggle.getAttribute("aria-expanded") === "true";
        toggle.addEventListener("click", () => setMenu(!isOpen()));
        navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));
        document.addEventListener("click", (e) => {
            if (isOpen() && !e.target.closest(".navbar")) setMenu(false);
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && isOpen()) { setMenu(false); toggle.focus(); }
        });
    }

    window.addEventListener("scroll", () => {
        let current = "";
        sections.forEach((section) => {
            const sectionTop = section.offsetTop;
            if (pageYOffset >= sectionTop - 150) {
                current = section.getAttribute("id");
            }
        });

        navLinks.forEach((link) => {
            link.classList.remove("active");
            if (link.getAttribute("href") === `#${current}`) {
                link.classList.add("active");
            }
        });
    });

    console.log(
        "%cPortfolio v2.0 - Carlos Barba Herrador",
        "color: #6366f1; font-size: 16px; font-weight: bold;"
    );
});
