document.addEventListener("DOMContentLoaded", () => {
    const loader = document.getElementById("loader");
    const header = document.getElementById("header");
    const menuToggle = document.getElementById("menuToggle");
    const navbar = document.getElementById("navbar");
    const navLinks = document.querySelectorAll(".nav-link");
    const revealItems = document.querySelectorAll(".reveal");
    const backToTop = document.getElementById("backToTop");

    window.addEventListener("load", () => setTimeout(() => loader.classList.add("hide"), 450));

    menuToggle.addEventListener("click", () => {
        const open = navbar.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", open);
        menuToggle.innerHTML = open
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';
    });

    navLinks.forEach(link => link.addEventListener("click", () => {
        navbar.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    }));

    const onScroll = () => {
        header.classList.toggle("scrolled", window.scrollY > 30);
        backToTop.classList.toggle("show", window.scrollY > 500);
    };
    window.addEventListener("scroll", onScroll);
    onScroll();

    const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealItems.forEach(item => revealObserver.observe(item));

    const sections = document.querySelectorAll(".section-anchor");
    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(link => link.classList.remove("active"));
            const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
            if (active) active.classList.add("active");
        });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => sectionObserver.observe(section));

    backToTop.addEventListener("click", () => window.scrollTo({top: 0, behavior: "smooth"}));

    // Gallery filters
    const filterButtons = document.querySelectorAll(".filter-btn");
    const galleryItems = [...document.querySelectorAll(".gallery-item")];

    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            const filter = btn.dataset.filter;

            galleryItems.forEach(item => {
                const match = filter === "all" || item.dataset.category === filter;
                item.classList.toggle("filtered-out", !match);
                if (match) {
                    item.style.animation = "galleryIn .45s ease";
                }
            });
        });
    });

    // Gallery lightbox
    const lightbox = document.getElementById("lightbox");
    const lightboxImage = document.getElementById("lightboxImage");
    const lightboxTitle = document.getElementById("lightboxTitle");
    const lightboxCategory = document.getElementById("lightboxCategory");
    const openButtons = [...document.querySelectorAll(".gallery-open")];
    const closeButton = document.getElementById("lightboxClose");
    const prevButton = document.getElementById("lightboxPrev");
    const nextButton = document.getElementById("lightboxNext");
    let currentIndex = 0;

    const visibleButtons = () => openButtons.filter(btn => !btn.closest(".gallery-item").classList.contains("filtered-out"));

    const showImage = index => {
        const buttons = visibleButtons();
        if (!buttons.length) return;
        currentIndex = (index + buttons.length) % buttons.length;
        const btn = buttons[currentIndex];
        lightboxImage.src = btn.dataset.full;
        lightboxImage.alt = btn.dataset.title;
        lightboxTitle.textContent = btn.dataset.title;
        lightboxCategory.textContent = btn.dataset.category;
    };

    const openLightbox = btn => {
        const buttons = visibleButtons();
        currentIndex = Math.max(0, buttons.indexOf(btn));
        showImage(currentIndex);
        lightbox.classList.add("open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.classList.add("no-scroll");
    };

    const closeLightbox = () => {
        lightbox.classList.remove("open");
        lightbox.setAttribute("aria-hidden", "true");
        document.body.classList.remove("no-scroll");
    };

    openButtons.forEach(btn => btn.addEventListener("click", () => openLightbox(btn)));
    closeButton.addEventListener("click", closeLightbox);
    prevButton.addEventListener("click", () => showImage(currentIndex - 1));
    nextButton.addEventListener("click", () => showImage(currentIndex + 1));

    lightbox.addEventListener("click", e => {
        if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", e => {
        if (!lightbox.classList.contains("open")) return;
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") showImage(currentIndex - 1);
        if (e.key === "ArrowRight") showImage(currentIndex + 1);
    });

    // Contact form validation
    const form = document.getElementById("contactForm");
    const fields = {
        name: {
            input: document.getElementById("name"),
            error: document.getElementById("nameError"),
            valid: v => v.trim().length >= 2,
            msg: "Please enter at least 2 characters."
        },
        email: {
            input: document.getElementById("email"),
            error: document.getElementById("emailError"),
            valid: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
            msg: "Please enter a valid email address."
        },
        phone: {
            input: document.getElementById("phone"),
            error: document.getElementById("phoneError"),
            valid: v => v.trim() === "" || /^[0-9+\-\s()]{7,18}$/.test(v.trim()),
            msg: "Please enter a valid phone number."
        },
        service: {
            input: document.getElementById("service"),
            error: document.getElementById("serviceError"),
            valid: v => v.trim() !== "",
            msg: "Please select a project type."
        },
        message: {
            input: document.getElementById("message"),
            error: document.getElementById("messageError"),
            valid: v => v.trim().length >= 10,
            msg: "Please write at least 10 characters."
        }
    };

    const validate = field => {
        const ok = field.valid(field.input.value);
        field.input.classList.toggle("invalid", !ok);
        field.input.classList.toggle("valid", ok);
        field.error.textContent = ok ? "" : field.msg;
        return ok;
    };

    Object.values(fields).forEach(field => {
        field.input.addEventListener("blur", () => validate(field));
        field.input.addEventListener("input", () => {
            if (field.input.classList.contains("invalid")) validate(field);
        });
    });

    form.addEventListener("submit", e => {
        e.preventDefault();
        const ok = Object.values(fields).map(validate).every(Boolean);
        if (!ok) {
            form.querySelector(".invalid")?.focus();
            return;
        }

        const success = document.getElementById("formSuccess");
        success.classList.add("show");
        form.reset();
        Object.values(fields).forEach(f => f.input.classList.remove("valid"));
        setTimeout(() => success.classList.remove("show"), 5000);
    });

    // Desktop hero parallax
    const hero = document.querySelector(".hero");
    window.addEventListener("scroll", () => {
        if (window.innerWidth > 768 && window.scrollY < hero.offsetHeight) {
            hero.style.backgroundPositionY = `${window.scrollY * 0.25}px`;
        }
    });
});
