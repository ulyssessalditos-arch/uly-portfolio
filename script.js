
"use strict";

const nav = document.getElementById("nav");

window.addEventListener("scroll", () => {
    if (window.scrollY > 40) {
        nav.classList.add("scrolled");
    } else {
        nav.classList.remove("scrolled");
    }
});

const hamburger = document.getElementById("hamburger");
const mobileMenu = document.getElementById("mobileMenu");
const mobileLinks = document.querySelectorAll(".mobile-link");

hamburger.addEventListener("click", () => {
    mobileMenu.classList.toggle("open");
    document.body.style.overflow = mobileMenu.classList.contains("open") ? "hidden" : "";
});

mobileLinks.forEach(link => {
    link.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        document.body.style.overflow = "";
    });
});

const fadeEls = document.querySelectorAll(
    ".stat-card, .skill-group, .project-card, .contact__item, .about__text, .about__stats"
);

fadeEls.forEach(el => el.classList.add("fade-in"));

const observer = new IntersectionObserver(
    entries => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add("visible");
                }, i * 60);
                observer.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.12 }
);

fadeEls.forEach(el => observer.observe(el));

const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav__links a");

const sectionObserver = new IntersectionObserver(
    entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(link => {
                    link.style.color = "";
                    if (link.getAttribute("href") === `#${entry.target.id}`) {
                        link.style.color = "var(--clr-accent)";
                    }
                });
            }
        });
    },
    { threshold: 0.4 }
);

sections.forEach(section => sectionObserver.observe(section));

const form = document.getElementById("contactForm");
const submitBtn = document.getElementById("submitBtn");
const formStatus = document.getElementById("formStatus");

const fields = {
    name: { el: document.getElementById("name"), err: document.getElementById("nameError") },
    email: { el: document.getElementById("email"), err: document.getElementById("emailError") },
    subject: { el: document.getElementById("subject"), err: document.getElementById("subjectError") },
    message: { el: document.getElementById("message"), err: document.getElementById("messageError") },
};

const validators = {
    name: v => v.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters).",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Please enter a valid email address.",
    subject: v => v.trim().length >= 3 ? "" : "Please enter a subject (at least 3 characters).",
    message: v => v.trim().length >= 10 ? "" : "Please write a message (at least 10 characters).",
};

function validateField(key) {
    const { el, err } = fields[key];
    const msg = validators[key](el.value);
    err.textContent = msg;
    el.classList.toggle("invalid", !!msg);
    return !msg;
}


Object.keys(fields).forEach(key => {
    fields[key].el.addEventListener("blur", () => validateField(key));
    fields[key].el.addEventListener("input", () => {
        if (fields[key].el.classList.contains("invalid")) validateField(key);
    });
});


form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const valid = Object.keys(fields).map(k => validateField(k)).every(Boolean);
    if (!valid) return;


    const btnText = submitBtn.querySelector(".btn-text");
    const btnLoading = submitBtn.querySelector(".btn-loading");
    btnText.style.display = "none";
    btnLoading.style.display = "inline";
    submitBtn.disabled = true;
    formStatus.className = "form-status";
    formStatus.style.display = "none";

    const payload = {
        name: fields.name.el.value.trim(),
        email: fields.email.el.value.trim(),
        subject: fields.subject.el.value.trim(),
        message: fields.message.el.value.trim(),
        _replyto: fields.email.el.value.trim(),
        _subject: `[Portfolio] ${fields.subject.el.value.trim()}`,
    };

    try {

        const FORMSPREE_ID = "YOUR_FORM_ID"; // ← Replace this

        if (FORMSPREE_ID === "YOUR_FORM_ID") {
            /* Demo mode: simulate success for testing */
            await new Promise(r => setTimeout(r, 1500));
            showSuccess();
            return;
        }

        const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(payload),
        });

        if (res.ok) {
            showSuccess();
        } else {
            const data = await res.json();
            throw new Error(data?.errors?.[0]?.message || "Something went wrong.");
        }
    } catch (err) {
        showError(err.message || "Failed to send. Please email me directly.");
    } finally {
        btnText.style.display = "inline";
        btnLoading.style.display = "none";
        submitBtn.disabled = false;
    }
});

function showSuccess() {
    form.reset();
    Object.keys(fields).forEach(k => {
        fields[k].el.classList.remove("invalid");
        fields[k].err.textContent = "";
    });
    formStatus.textContent = "✅ Message sent! I'll get back to you soon.";
    formStatus.className = "form-status success";
}

function showError(msg) {
    formStatus.textContent = `❌ ${msg}`;
    formStatus.className = "form-status error";
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
        const target = document.querySelector(this.getAttribute("href"));
        if (target) {
            e.preventDefault();
            const offset = 80;
            const top = target.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top, behavior: "smooth" });
        }
    });
});

const yearEl = document.querySelector(".footer__copy");
if (yearEl) {
    yearEl.textContent = yearEl.textContent.replace("2025", new Date().getFullYear());
}