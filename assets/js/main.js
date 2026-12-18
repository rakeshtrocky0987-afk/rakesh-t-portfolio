/**
 * ==========================================================================
 * RAKESH T PORTFOLIO - INTERACTIVE SCRIPTS
 * ==========================================================================
 */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const config = window.PORTFOLIO_CONFIG || {};

  /**
   * Resolve a dotted path like "socials.github" on an object.
   */
  function getConfigValue(obj, path) {
    return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
  }

  /**
   * Escape HTML characters for safe dynamic rendering.
   */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * 1. Apply centralized configuration values to DOM elements.
   */
  function applyPortfolioConfig() {
    document.querySelectorAll("[data-config-href]").forEach((el) => {
      const path = el.getAttribute("data-config-href");
      const val = getConfigValue(config, path);
      if (typeof val === "string" && val.trim() !== "") {
        el.setAttribute("href", val);
        if (val.startsWith("http")) {
          el.setAttribute("target", "_blank");
          el.setAttribute("rel", "noopener noreferrer");
        }
      } else if (el.hasAttribute("data-demo-link")) {
        el.setAttribute("href", "#contact");
        el.removeAttribute("target");
        el.setAttribute("title", "Live demo URL not deployed yet — contact Rakesh for a walkthrough");
      }
    });

    document.querySelectorAll("[data-config-text]").forEach((el) => {
      const path = el.getAttribute("data-config-text");
      const val = getConfigValue(config, path);
      if (typeof val === "string" && val.trim() !== "") {
        el.textContent = val;
      }
    });

    document.querySelectorAll("[data-config-src]").forEach((el) => {
      const path = el.getAttribute("data-config-src");
      const val = getConfigValue(config, path);
      if (typeof val === "string" && val.trim() !== "") {
        el.setAttribute("src", val);
      }
    });

    // Render verified certifications if provided in config.js
    const certContainer = document.getElementById("certificationsContainer");
    if (certContainer && Array.isArray(config.certifications) && config.certifications.length > 0) {
      certContainer.innerHTML = config.certifications
        .map((cert) => {
          const title = escapeHtml(cert.title || "Certification");
          const issuer = escapeHtml(cert.issuer || "");
          const year = escapeHtml(cert.year || "");
          const link = cert.url
            ? `<a href="${escapeHtml(cert.url)}" target="_blank" rel="noopener noreferrer" class="text-neon-blue small">Verify <i class="fa-solid fa-arrow-up-right-from-square ms-1"></i></a>`
            : "";
          return `
            <div class="cert-list-item">
              <div>
                <strong class="d-block text-white small">${title}</strong>
                <span class="small text-secondary-custom">${issuer}${year ? ` &bull; ${year}` : ""}</span>
              </div>
              ${link}
            </div>
          `;
        })
        .join("");
    }
  }

  /**
   * 2. Animated RT Preloader
   */
  function initPreloader() {
    const preloader = document.getElementById("preloader");
    if (!preloader) {
      document.body.classList.remove("is-loading");
      return;
    }

    const hidePreloader = () => {
      preloader.classList.add("is-hidden");
      document.body.classList.remove("is-loading");
    };

    if (prefersReducedMotion) {
      hidePreloader();
      return;
    }

    window.addEventListener("load", () => {
      setTimeout(hidePreloader, 450);
    });

    // Safety fallback in case external resources stall
    setTimeout(hidePreloader, 2200);
  }

  /**
   * 3. Typing Animation for Hero Role Line
   */
  function initTypingAnimation() {
    const target = document.getElementById("typingText");
    if (!target) return;

    const phrases = Array.isArray(config.typingPhrases) && config.typingPhrases.length
      ? config.typingPhrases
      : ["MCA Student | Python Developer | Software Developer"];

    if (prefersReducedMotion) {
      target.textContent = phrases[0];
      return;
    }

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    target.textContent = "";

    function tick() {
      const current = phrases[phraseIndex];

      if (!isDeleting) {
        charIndex += 1;
        target.textContent = current.slice(0, charIndex);

        if (charIndex === current.length) {
          // Hold full string long enough for effortless reading before retyping
          isDeleting = true;
          setTimeout(tick, 3200);
          return;
        }
        setTimeout(tick, 55);
      } else {
        charIndex -= 1;
        target.textContent = current.slice(0, charIndex);

        if (charIndex === 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          setTimeout(tick, 420);
          return;
        }
        setTimeout(tick, 28);
      }
    }

    setTimeout(tick, 650);
  }

  /**
   * 4. Navbar Scroll Transition, Scroll-Spy & Mobile Auto-Close
   */
  function initNavbar() {
    const navbar = document.getElementById("mainNavbar");
    const navLinks = Array.from(document.querySelectorAll("#navbarNav .nav-link"));
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const navbarCollapse = document.getElementById("navbarNav");

    function updateNavbarState() {
      if (!navbar) return;
      navbar.classList.toggle("navbar-scrolled", window.scrollY > 36);

      const scrollMarker = window.scrollY + 140;
      let activeId = sections[0] ? sections[0].id : "";

      sections.forEach((section) => {
        if (scrollMarker >= section.offsetTop) {
          activeId = section.id;
        }
      });

      navLinks.forEach((link) => {
        const href = link.getAttribute("href");
        link.classList.toggle("active", href === `#${activeId}`);
      });
    }

    window.addEventListener("scroll", updateNavbarState, { passive: true });
    updateNavbarState();

    // Close mobile menu after link click
    if (navbarCollapse && window.bootstrap) {
      navLinks.forEach((link) => {
        link.addEventListener("click", () => {
          const bsCollapse = window.bootstrap.Collapse.getInstance(navbarCollapse);
          if (bsCollapse) {
            bsCollapse.hide();
          }
        });
      });
    }
  }

  /**
   * 5. Smooth Fade-In & Slide-Up Scroll Reveal
   */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll(".reveal");
    if (!revealEls.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.getAttribute("data-delay")) || 0;
          setTimeout(() => {
            entry.target.classList.add("is-visible");
          }, delay);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /**
   * 6. Animated Skill Progress Bars & Category Filter
   */
  function initSkillBarsAndFilter() {
    const skillFills = document.querySelectorAll(".skill-fill");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const categoryCols = document.querySelectorAll(".skill-category-col");

    function animateBars(scope = document) {
      scope.querySelectorAll(".skill-fill").forEach((bar) => {
        const level = bar.getAttribute("data-level") || "0";
        bar.style.width = `${level}%`;
      });
    }

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      animateBars();
    } else if (skillFills.length) {
      const skillsSection = document.getElementById("skills");
      const barObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateBars();
              barObserver.disconnect();
            }
          });
        },
        { threshold: 0.2 }
      );
      if (skillsSection) {
        barObserver.observe(skillsSection);
      }
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute("data-filter");

        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        categoryCols.forEach((col) => {
          const cat = col.getAttribute("data-category");
          const shouldShow = selected === "all" || cat === selected;
          col.classList.toggle("is-hidden", !shouldShow);
          if (shouldShow) {
            col.classList.add("is-visible");
            animateBars(col);
          }
        });
      });
    });
  }

  /**
   * 7. Animated Counters for Academic Achievements
   */
  function initCounters() {
    const counters = document.querySelectorAll(".counter");
    if (!counters.length) return;

    function runCounter(el) {
      const target = parseFloat(el.getAttribute("data-target")) || 0;
      const decimals = parseInt(el.getAttribute("data-decimals"), 10) || 0;

      if (prefersReducedMotion) {
        el.textContent = target.toFixed(decimals);
        return;
      }

      const duration = 1400;
      const startTime = performance.now();

      function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        el.textContent = current.toFixed(decimals);

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = target.toFixed(decimals);
        }
      }

      requestAnimationFrame(step);
    }

    if (!("IntersectionObserver" in window)) {
      counters.forEach(runCounter);
      return;
    }

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  }

  /**
   * 8. Subtle 3D Tilt Effect on Project Cards (Desktop Pointer Devices)
   */
  function initTiltCards() {
    if (prefersReducedMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    const cards = document.querySelectorAll("[data-tilt]");
    cards.forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const rotateY = ((x / rect.width) - 0.5) * 10;
        const rotateX = (0.5 - (y / rect.height)) * 10;

        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)";
      });
    });
  }

  /**
   * 9. Custom Desktop Cursor
   */
  function initCustomCursor() {
    const dot = document.getElementById("cursorDot");
    const outline = document.getElementById("cursorOutline");
    if (!dot || !outline || prefersReducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    document.body.classList.add("has-custom-cursor");

    let mouseX = -100;
    let mouseY = -100;
    let outlineX = -100;
    let outlineY = -100;

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    });

    function animateOutline() {
      outlineX += (mouseX - outlineX) * 0.18;
      outlineY += (mouseY - outlineY) * 0.18;
      outline.style.left = `${outlineX}px`;
      outline.style.top = `${outlineY}px`;
      requestAnimationFrame(animateOutline);
    }
    requestAnimationFrame(animateOutline);

    const interactiveSelector = "a, button, input, textarea, .project-card, .filter-btn";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(interactiveSelector)) {
        document.body.classList.add("cursor-hover");
      }
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(interactiveSelector)) {
        document.body.classList.remove("cursor-hover");
      }
    });

    document.addEventListener("mouseleave", () => {
      dot.style.opacity = "0";
      outline.style.opacity = "0";
    });
    document.addEventListener("mouseenter", () => {
      dot.style.opacity = "1";
      outline.style.opacity = "1";
    });
  }

  /**
   * 10. Floating Particles Background (Lightweight Canvas)
   */
  function initParticles() {
    const canvas = document.getElementById("particlesCanvas");
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles = [];
    let animationId = null;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = window.innerWidth < 768 ? 26 : 52;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.38,
        radius: Math.random() * 1.9 + 0.8,
        color: Math.random() > 0.45 ? "rgba(56, 189, 248, 0.55)" : "rgba(168, 85, 247, 0.5)"
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const other = particles[j];
          const dx = p.x - other.x;
          const dy = p.y - other.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 130) * 0.12})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      animationId = requestAnimationFrame(draw);
    }

    resize();
    draw();

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      } else if (!document.hidden && !animationId) {
        draw();
      }
    });
  }

  /**
   * 11. Back-to-Top Button with Scroll Progress Indicator
   */
  function initBackToTop() {
    const btn = document.getElementById("backToTop");
    const circle = document.getElementById("scrollProgressCircle");
    if (!btn) return;

    const circumference = 132;

    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;

      btn.classList.toggle("is-visible", scrollTop > 320);

      if (circle) {
        circle.style.strokeDashoffset = String(circumference - progress * circumference);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /**
   * 12. Contact Form Validation & Submission Handler
   */
  function initContactForm() {
    const form = document.getElementById("contactForm");
    const feedback = document.getElementById("formFeedback");
    if (!form || !feedback) return;

    const nameInput = document.getElementById("contactName");
    const emailInput = document.getElementById("contactEmail");
    const subjectInput = document.getElementById("contactSubject");
    const messageInput = document.getElementById("contactMessage");
    const requestIdInput = form.querySelector('[name="requestId"]');
    const parentOriginInput = form.querySelector('[name="parentOrigin"]');
    const submitButton = form.querySelector('button[type="submit"]');
    const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
    const targetEmail = (config.socials && config.socials.email) || "rakeshtrocky0987@gmail.com";
    const endpoint = typeof config.messageLogEndpoint === "string" ? config.messageLogEndpoint.trim() : "";
    const submissionFrame = document.createElement("iframe");
    submissionFrame.name = "portfolioContactSubmission";
    submissionFrame.title = "Contact message submission";
    submissionFrame.hidden = true;
    submissionFrame.tabIndex = -1;
    document.body.appendChild(submissionFrame);

    let pendingRequestId = "";
    let submissionTimer = null;
    const originalButtonContent = submitButton ? submitButton.innerHTML : "";

    function showFeedback(message, isSuccess) {
      feedback.className = `form-feedback mt-4 ${isSuccess ? "is-success" : "is-error"}`;
      feedback.innerHTML = message;
    }

    function setSubmitting(isSubmitting) {
      if (!submitButton) return;
      submitButton.disabled = isSubmitting;
      submitButton.innerHTML = isSubmitting
        ? '<i class="fa-solid fa-spinner fa-spin me-2" aria-hidden="true"></i>Saving message…'
        : originalButtonContent;
    }

    function isAppsScriptOrigin(origin) {
      try {
        const hostname = new URL(origin).hostname;
        return hostname === "script.google.com" ||
          hostname === "script.googleusercontent.com" ||
          hostname.endsWith(".script.googleusercontent.com");
      } catch (_error) {
        return false;
      }
    }

    window.addEventListener("message", (event) => {
      const result = event.data;
      if (!isAppsScriptOrigin(event.origin) ||
          !result ||
          result.type !== "portfolio-contact-result" ||
          result.requestId !== pendingRequestId) {
        return;
      }

      if (submissionTimer) window.clearTimeout(submissionTimer);
      pendingRequestId = "";
      setSubmitting(false);

      if (result.status === "success") {
        showFeedback(
          `<i class="fa-solid fa-circle-check me-2"></i>Thank you, <strong>${escapeHtml(nameInput.value.trim())}</strong>! Your message was saved with its submission time. I’ll follow up at <strong>${escapeHtml(emailInput.value.trim())}</strong>.`,
          true
        );
        form.reset();
        return;
      }

      const message = result.status === "rate_limited"
        ? "Please wait a little before sending another message."
        : result.status === "invalid"
          ? "Please check your name, email, subject, and message, then try again."
          : "The message could not be saved. Please try again or email me directly.";
      showFeedback(
        `<i class="fa-solid fa-circle-exclamation me-2"></i>${message}`,
        false
      );
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const subjectVal = subjectInput.value.trim();
      const messageVal = messageInput.value.trim();

      const isEmailValid = emailRegex.test(emailVal);
      emailInput.setCustomValidity(isEmailValid ? "" : "Invalid email");

      if (!form.checkValidity() || nameVal.length < 2 || subjectVal.length < 3 || messageVal.length < 10) {
        form.classList.add("was-validated");
        showFeedback(
          '<i class="fa-solid fa-circle-exclamation me-2"></i>Please fill in all required fields with valid information.',
          false
        );
        return;
      }

      form.classList.remove("was-validated");

      if (!endpoint) {
        const mailtoSubject = encodeURIComponent(`[Portfolio] ${subjectVal}`);
        const mailtoBody = encodeURIComponent(`Name: ${nameVal}\\nEmail: ${emailVal}\\n\\n${messageVal}`);
        const mailtoLink = `mailto:${targetEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;
        showFeedback(
          `<i class="fa-solid fa-circle-exclamation me-2"></i>The Google Sheet connection is not configured yet. You can still <a href="${mailtoLink}" class="text-decoration-underline fw-semibold">send this message by email</a> or reach me at <strong>${escapeHtml(targetEmail)}</strong>.`,
          false
        );
        return;
      }

      let endpointUrl;
      try {
        endpointUrl = new URL(endpoint);
        const isExpectedEndpoint = endpointUrl.protocol === "https:" &&
          endpointUrl.hostname === "script.google.com" &&
          endpointUrl.pathname.includes("/macros/s/") &&
          endpointUrl.pathname.endsWith("/exec");
        if (!isExpectedEndpoint) throw new Error("Unexpected endpoint");
      } catch (_error) {
        showFeedback(
          '<i class="fa-solid fa-circle-exclamation me-2"></i>The message log endpoint is not configured correctly. Please email me directly.',
          false
        );
        return;
      }

      const requestId = window.crypto && typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      requestIdInput.value = requestId;
      parentOriginInput.value = window.location.origin;
      pendingRequestId = requestId;
      setSubmitting(true);
      showFeedback(
        '<i class="fa-solid fa-spinner fa-spin me-2"></i>Saving your message…',
        true
      );

      form.method = "POST";
      form.action = endpointUrl.href;
      form.target = submissionFrame.name;
      submissionTimer = window.setTimeout(() => {
        if (pendingRequestId !== requestId) return;
        pendingRequestId = "";
        setSubmitting(false);
        showFeedback(
          '<i class="fa-solid fa-circle-exclamation me-2"></i>No save confirmation arrived. Check the sheet before sending again.',
          false
        );
      }, 20000);

      HTMLFormElement.prototype.submit.call(form);
    });
  }
  /**
   * Initialize all portfolio modules once DOM is ready.
   */
  document.addEventListener("DOMContentLoaded", () => {
    applyPortfolioConfig();
    initPreloader();
    initTypingAnimation();
    initNavbar();
    initScrollReveal();
    initSkillBarsAndFilter();
    initCounters();
    initTiltCards();
    initCustomCursor();
    initParticles();
    initBackToTop();
    initContactForm();
  });
})();
