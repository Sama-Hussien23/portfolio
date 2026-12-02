const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


// 1. Typing Effect
const text = "Front-End";
const typingElement = document.getElementById("typing-text");

let index = 0;

function typeText() {
    if (typingElement && index < text.length) {
        typingElement.textContent += text[index];
        index++;
        setTimeout(typeText, 150);
    }
}

// start after the hero fade-in so it feels smooth
setTimeout(typeText, prefersReducedMotion ? 0 : 1300);


// 2. Mobile Navbar (animated open / close)
const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");

if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
        const open = navLinks.classList.toggle("active");
        menuBtn.classList.toggle("open", open);
        menuBtn.textContent = open ? "✕" : "☰";
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            navLinks.classList.remove("active");
            menuBtn.classList.remove("open");
            menuBtn.textContent = "☰";
        });
    });
}


// 3. Smooth Mouse Glow (eased follow with requestAnimationFrame)
const mouseGlow = document.querySelector(".mouse-glow");

if (mouseGlow && !prefersReducedMotion) {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;

    document.addEventListener("mousemove", function (event) {
        targetX = event.clientX;
        targetY = event.clientY;
        mouseGlow.classList.add("visible");
    });

    document.addEventListener("mouseleave", function () {
        mouseGlow.classList.remove("visible");
    });

    (function followMouse() {
        currentX += (targetX - currentX) * 0.12;
        currentY += (targetY - currentY) * 0.12;
        mouseGlow.style.left = currentX + "px";
        mouseGlow.style.top = currentY + "px";
        requestAnimationFrame(followMouse);
    })();
}


// 4. Scroll Reveal Animation (staggered)
const revealElements = document.querySelectorAll(
    ".about-content, .info-card, .projects-heading, .project-card, " +
    ".contact-heading, .contact-info, .contact-form, .footer"
);

const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        el.classList.add("show");
        observer.unobserve(el);

        // once the animation is done, hand control back to the normal hover transitions
        const delay = parseFloat(el.style.getPropertyValue("--delay")) || 0;
        setTimeout(function () {
            el.classList.remove("reveal", "show", "reveal-left", "reveal-right");
            el.style.removeProperty("--delay");
        }, delay * 1000 + 2200);
    });
}, {
    threshold: 0.15,
    rootMargin: "0px 0px -40px 0px"
});

// groups of siblings get a staggered delay
const staggerGroups = [".about-info", ".projects-container"];
staggerGroups.forEach(function (selector) {
    const group = document.querySelector(selector);
    if (!group) return;
    Array.from(group.children).forEach(function (child, i) {
        child.style.setProperty("--delay", (i * 0.25) + "s");
    });
});

revealElements.forEach(function (element) {
    element.classList.add("reveal");

    if (element.matches(".about-content, .contact-info")) {
        element.classList.add("reveal-left");
    } else if (element.matches(".contact-form")) {
        element.classList.add("reveal-right");
    }

    observer.observe(element);
});


// 5. Scroll Progress Bar + Navbar shadow + Active link highlight
const progressBar = document.getElementById("scroll-progress");
const navbar = document.querySelector(".navbar");
const sections = document.querySelectorAll("main section[id]");
const links = document.querySelectorAll(".nav-links a");

let ticking = false;

function onScroll() {
    const scrollTop = window.scrollY;
    const height = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar) {
        progressBar.style.transform = "scaleX(" + (height > 0 ? scrollTop / height : 0) + ")";
    }

    if (navbar) {
        navbar.classList.toggle("scrolled", scrollTop > 20);
    }

    let current = "home";
    sections.forEach(function (section) {
        if (scrollTop >= section.offsetTop - 200) {
            current = section.id;
        }
    });

    links.forEach(function (link) {
        link.classList.toggle("current", link.getAttribute("href") === "#" + current);
    });

    ticking = false;
}

window.addEventListener("scroll", function () {
    if (!ticking) {
        requestAnimationFrame(onScroll);
        ticking = true;
    }
}, { passive: true });

onScroll();


// 6. EmailJS
emailjs.init({
    publicKey: "mltkDSw4rVVPPdq7W"
});

const contactForm = document.getElementById("contact-form");

if (contactForm) {
    const submitBtn = contactForm.querySelector("button[type='submit']");

    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.classList.add("sending");
        submitBtn.textContent = "Sending...";

        emailjs.sendForm(
            "service_8ygr76q",
            "template_ysih9bc",
            contactForm
        )
        .then(function () {
            submitBtn.classList.remove("sending");
            submitBtn.classList.add("sent");
            submitBtn.textContent = "Sent! ❤️";
            contactForm.reset();
        })
        .catch(function (error) {
            submitBtn.classList.remove("sending");
            submitBtn.classList.add("failed");
            submitBtn.textContent = "Failed, try again";
            console.log(error);
        })
        .finally(function () {
            setTimeout(function () {
                submitBtn.disabled = false;
                submitBtn.classList.remove("sent", "failed");
                submitBtn.textContent = originalText;
            }, 2500);
        });
    });
}

