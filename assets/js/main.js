// Shared interactions for TechFix Studio static pages.
document.addEventListener("DOMContentLoaded", () => {
  const siteHeader = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  const updateHeaderState = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle("scrolled", window.scrollY > 10);
  };

  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.innerHTML = isOpen
        ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
      });
    });
  }

  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const linkPage = link.getAttribute("href");
    if (linkPage === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  document.querySelectorAll(".faq-question").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".faq-item");
      const answer = item.querySelector(".faq-answer");
      const isActive = item.classList.toggle("active");
      button.setAttribute("aria-expanded", String(isActive));
      answer.style.maxHeight = isActive ? `${answer.scrollHeight}px` : "0";
    });
  });

  const scrollTop = document.querySelector(".scroll-top");
  if (scrollTop) {
    window.addEventListener("scroll", () => {
      scrollTop.classList.toggle("visible", window.scrollY > 420);
    });

    scrollTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (window.AOS) {
    AOS.init({
      duration: 650,
      easing: "ease-out-cubic",
      once: true,
      offset: 80,
    });
  }

  if (window.Swiper && document.querySelector(".testimonial-swiper")) {
    new Swiper(".testimonial-swiper", {
      loop: true,
      spaceBetween: 22,
      autoplay: {
        delay: 4200,
        disableOnInteraction: false,
      },
      pagination: {
        el: ".swiper-pagination",
        clickable: true,
      },
      breakpoints: {
        760: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      },
    });
  }

  document.querySelectorAll(".btn").forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      const ripple = document.createElement("span");
      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.className = "ripple";
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      button.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 620);
    });
  });

  const counters = document.querySelectorAll("[data-count]");
  const runCounter = (counter) => {
    const target = Number(counter.dataset.count);
    const suffix = counter.dataset.suffix || "";
    const duration = 1200;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.floor(target * (1 - Math.pow(1 - progress, 3)));
      counter.textContent = `${value}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window && counters.length) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.35 });

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(runCounter);
  }

  const quoteForm = document.querySelector(".quote-form");
  if (quoteForm) {
    quoteForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const isValid = validateQuoteForm(quoteForm);
      if (!isValid) return;

      const success = quoteForm.querySelector(".form-success");
      if (success) {
        success.classList.add("visible");
        success.setAttribute("role", "status");
      }
      quoteForm.reset();
    });
  }
});

function validateQuoteForm(form) {
  let valid = true;
  const rules = {
    name: {
      test: (value) => value.trim().length >= 2,
      message: "Please enter your full name.",
    },
    phone: {
      test: (value) => /^[6-9]\d{9}$/.test(value.trim()),
      message: "Enter a valid 10-digit Indian mobile number.",
    },
    email: {
      test: (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
      message: "Enter a valid email address or leave it blank.",
    },
    device: {
      test: (value) => value.trim() !== "",
      message: "Please choose your device type.",
    },
    issue: {
      test: (value) => value.trim().length >= 10,
      message: "Describe the issue in at least 10 characters.",
    },
  };

  Object.entries(rules).forEach(([fieldName, rule]) => {
    const field = form.elements[fieldName];
    if (!field) return;

    const error = form.querySelector(`[data-error-for="${fieldName}"]`);
    const passed = rule.test(field.value);
    if (error) error.textContent = passed ? "" : rule.message;
    field.setAttribute("aria-invalid", String(!passed));
    valid = valid && passed;
  });

  return valid;
}
