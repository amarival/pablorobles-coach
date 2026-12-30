(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* 1. Language preference cookie (for functions/index.js root redirect) */
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-lang]");
    if (!link) return;
    const lang = link.getAttribute("data-lang");
    if (lang === "es" || lang === "en") {
      document.cookie = `lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }
  });

  /* 2. Top Scroll-Progress Bar & Sticky Frosted Header */
  const progressBar = document.querySelector(".scroll-progress");
  const header = document.querySelector(".site-header");
  const updateScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle("is-scrolled", y > 16);
    }
    if (progressBar) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      progressBar.style.transform = `scaleX(${ratio})`;
    }
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  /* 3. Accessible Desktop Dropdown ("Más" / "More") */
  document.querySelectorAll(".nav-dropdown").forEach((dropdown) => {
    const trigger = dropdown.querySelector("[data-dropdown-toggle]");
    if (!trigger) return;
    const close = () => {
      dropdown.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    };
    const toggle = () => {
      const open = !dropdown.classList.contains("is-open");
      dropdown.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", String(open));
    };
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      toggle();
    });
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
    dropdown.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        close();
        trigger.focus();
      }
    });
    document.addEventListener("click", (e) => {
      if (!dropdown.contains(e.target)) close();
    });
  });

  /* 4. Accessible Mobile Drawer (< 960px) */
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const drawer = document.querySelector("[data-mobile-drawer]");
  if (menuBtn && drawer) {
    const setDrawer = (open) => {
      drawer.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      drawer.setAttribute("aria-hidden", String(!open));
    };
    menuBtn.addEventListener("click", () => {
      setDrawer(!drawer.classList.contains("is-open"));
    });
    drawer.addEventListener("click", (e) => {
      if (e.target.closest("a")) setDrawer(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawer(false);
        menuBtn.focus();
      }
    });
  }

  /* 5. Pointer-Tracking Radial Spotlight Glow on Desktop Cards */
  if (!reducedMotion.matches && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".glow-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  /* 6. Interactive Tabbed Stage (Single Active Card on Mobile, Dual Split on Desktop) */
  document.querySelectorAll("[data-tabs]").forEach((group) => {
    const tabs = Array.from(group.querySelectorAll('[role="tab"]'));
    const panels = Array.from(group.querySelectorAll('[data-tab-panel]'));
    const activate = (targetKey) => {
      tabs.forEach((tab) => {
        const active = tab.getAttribute("data-tab-target") === targetKey;
        tab.setAttribute("aria-selected", String(active));
      });
      panels.forEach((panel) => {
        const active = panel.getAttribute("data-tab-panel") === targetKey;
        panel.classList.toggle("is-active-panel", active);
        panel.classList.toggle("is-highlighted", active);
      });
    };
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => activate(tab.getAttribute("data-tab-target")));
    });
  });

  /* 7. Mobile-Only Collapsible Details (<details class="mobile-collapse" data-desktop-open>) */
  const mobileMq = window.matchMedia("(max-width: 767px)");
  const syncMobileDetails = () => {
    document.querySelectorAll("details.mobile-collapse[data-desktop-open]").forEach((det) => {
      det.open = !mobileMq.matches;
    });
  };
  syncMobileDetails();
  if (typeof mobileMq.addEventListener === "function") {
    mobileMq.addEventListener("change", syncMobileDetails);
  }

  /* 8. Horizontal Swipe Carousels + Auto-Generated Pagination Dots (Mobile) */
  document.querySelectorAll(".mobile-carousel").forEach((track) => {
    const items = Array.from(track.children);
    if (items.length < 2) return;
    const dotsWrap = document.createElement("div");
    dotsWrap.className = "carousel-dots";
    dotsWrap.setAttribute("role", "tablist");
    dotsWrap.setAttribute("aria-label", track.getAttribute("data-carousel-label") || "Slides");

    const dots = items.map((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = idx === 0 ? "carousel-dot is-active" : "carousel-dot";
      btn.setAttribute("aria-label", `${idx + 1} / ${items.length}`);
      btn.addEventListener("click", () => {
        item.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", inline: "start", block: "nearest" });
      });
      dotsWrap.appendChild(btn);
      return btn;
    });

    track.insertAdjacentElement("afterend", dotsWrap);

    const updateActiveDot = () => {
      const trackLeft = track.getBoundingClientRect().left;
      let closestIdx = 0;
      let minDist = Infinity;
      items.forEach((item, idx) => {
        const dist = Math.abs(item.getBoundingClientRect().left - trackLeft);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      dots.forEach((d, idx) => d.classList.toggle("is-active", idx === closestIdx));
    };

    let raf = 0;
    track.addEventListener("scroll", () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        updateActiveDot();
        raf = 0;
      });
    }, { passive: true });
  });

  /* 9. Interactive Path Finder Quiz on Router Homepage (Safe DOM textContent only) */
  document.querySelectorAll("[data-path-finder]").forEach((widget) => {
    const buttons = Array.from(widget.querySelectorAll("[data-finder-choice]"));
    const titleEl = widget.querySelector("[data-finder-title]");
    const copyEl = widget.querySelector("[data-finder-copy]");
    const ctaEl = widget.querySelector("[data-finder-cta]");
    const resultWrap = widget.querySelector("[data-finder-result]");
    if (!titleEl || !copyEl || !ctaEl || !resultWrap) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        titleEl.textContent = btn.getAttribute("data-rec-title") || "";
        copyEl.textContent = btn.getAttribute("data-rec-copy") || "";
        ctaEl.textContent = btn.getAttribute("data-rec-cta") || "";
        ctaEl.setAttribute("href", btn.getAttribute("data-rec-href") || "#");
        resultWrap.hidden = false;
      });
    });
  });

  /* 10. Copy-to-Clipboard Helper (Safe Feedback) */
  document.querySelectorAll("[data-copy-text]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-copy-text");
      if (!value || !navigator.clipboard) return;
      const original = btn.textContent;
      navigator.clipboard.writeText(value).then(() => {
        btn.textContent = btn.getAttribute("data-copied-label") || "Copied";
        window.setTimeout(() => {
          btn.textContent = original;
        }, 2000);
      }).catch(() => {});
    });
  });

  /* 11. Contact Form Service Pre-Selection (?servicio=nutricion|cambio|orientacion) & Timing Guard */
  const serviceSelect = document.querySelector("[data-service-select]");
  if (serviceSelect) {
    const params = new URLSearchParams(window.location.search);
    const svc = (params.get("servicio") || params.get("service") || "").toLowerCase();
    const map = {
      nutricion: "nutricion",
      nutrition: "nutricion",
      cambio: "cambio",
      change: "cambio",
      orientacion: "orientacion",
      orientation: "orientacion",
    };
    if (map[svc]) {
      serviceSelect.value = map[svc];
    }
  }

  const contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    const loadedAt = Date.now();
    const statusEl = contactForm.querySelector("[data-form-status]");
    contactForm.addEventListener("submit", (e) => {
      const hp = contactForm.querySelector('input[name="website_url"]');
      if (hp && hp.value.trim() !== "") {
        e.preventDefault();
        return;
      }
      if (Date.now() - loadedAt < 2500) {
        e.preventDefault();
        if (statusEl) {
          statusEl.textContent = statusEl.getAttribute("data-wait-msg") || "Please wait a moment before sending.";
        }
        return;
      }
      if (contactForm.getAttribute("data-demo-mode") === "true") {
        e.preventDefault();
        const redirectTarget = contactForm.getAttribute("data-thank-you");
        if (redirectTarget) {
          window.location.href = redirectTarget;
        }
      }
    });
  }

  /* 12. Staggered Scroll Reveals & Verified Numeric Counters */
  const reveals = document.querySelectorAll(".reveal");
  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    reveals.forEach((el) => revealObs.observe(el));
  }

  const counters = document.querySelectorAll("[data-count-to]");
  if (counters.length && !reducedMotion.matches && "IntersectionObserver" in window) {
    const countObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute("data-count-to"), 10);
        const suffix = el.getAttribute("data-count-suffix") || "";
        if (Number.isNaN(target)) return;
        const start = performance.now();
        const duration = 650;
        const tick = (now) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${Math.round(target * eased)}${suffix}`;
          if (p < 1) {
            window.requestAnimationFrame(tick);
          } else {
            el.textContent = `${target}${suffix}`;
          }
        };
        window.requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach((c) => countObs.observe(c));
  }
})();
