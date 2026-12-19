"use strict";

/* =========================================================
   DESIGN ENHANCEMENTS (redesign v2)
   - scroll progress bar
   - active nav link while scrolling
   - typing role line + stats counter in the hero
   - fade-in of cards and headings on scroll
   - skill bars that fill up when visible
   - mouse-follow glow on cards
   - back-to-top button
   Remove this file's <script> tag to turn all of it off.
========================================================= */

(function () {
  const isGerman = document.documentElement.lang === "de";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const TEXT = isGerman
    ? {
        rolePrefix: "Softwaretechnik-Student · ",
        roles: ["Webentwickler", "Python-Entwickler", "KI-Enthusiast", "IT-Support"],
        certificates: "Zertifikate",
        projects: "Projekte",
        languages: "Sprachen",
        backToTop: "Nach oben",
      }
    : {
        rolePrefix: "Software Engineering Student · ",
        roles: ["Web Developer", "Python Developer", "AI Enthusiast", "IT Support"],
        certificates: "Certificates",
        projects: "Projects",
        languages: "Languages",
        backToTop: "Back to top",
      };

  /* ---------- Scroll progress bar ---------- */

  function initScrollProgress() {
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    document.body.appendChild(bar);

    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, ratio)) + ")";
    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- Back to top ---------- */

  function initBackToTop() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "back-to-top";
    btn.setAttribute("aria-label", TEXT.backToTop);
    btn.title = TEXT.backToTop;
    btn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    document.body.appendChild(btn);

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });

    window.addEventListener(
      "scroll",
      function () {
        btn.classList.toggle("show", window.scrollY > 600);
      },
      { passive: true },
    );
  }

  /* ---------- Active nav link ---------- */

  function initScrollSpy() {
    const links = Array.from(document.querySelectorAll('nav a[href^="#"]'));
    const targets = links
      .map(function (link) {
        return document.querySelector(link.getAttribute("href"));
      })
      .filter(Boolean);

    function update() {
      const line = window.scrollY + window.innerHeight * 0.35;
      let current = null;

      targets.forEach(function (el) {
        if (el.offsetTop <= line) current = el;
      });

      links.forEach(function (link) {
        const on = current && link.getAttribute("href") === "#" + current.id;
        link.classList.toggle("active", Boolean(on));
      });
    }

    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- Hero: typing role + stats ---------- */

  function initHeroExtras() {
    const hero = document.querySelector(".hero");
    const name = hero && hero.querySelector("h1");
    if (!hero || !name) return;

    const role = document.createElement("div");
    role.className = "hero-role";
    role.innerHTML =
      TEXT.rolePrefix + '<span class="typed"></span><span class="caret" aria-hidden="true"></span>';
    name.insertAdjacentElement("afterend", role);

    const typed = role.querySelector(".typed");
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function tick() {
      const word = TEXT.roles[roleIndex];

      if (!deleting) {
        charIndex++;
        typed.textContent = word.slice(0, charIndex);
        if (charIndex === word.length) {
          deleting = true;
          return setTimeout(tick, 1800);
        }
        return setTimeout(tick, 85);
      }

      charIndex--;
      typed.textContent = word.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % TEXT.roles.length;
        return setTimeout(tick, 350);
      }
      setTimeout(tick, 45);
    }

    if (reduceMotion) {
      typed.textContent = TEXT.roles[0];
    } else {
      tick();
    }

    // Stats are counted from the page itself, so they stay correct
    // when you add or remove certificates, projects or languages.
    const languagesHeading = Array.from(document.querySelectorAll("section > h2")).find(
      function (h) {
        return /^(Languages|Sprachen)$/i.test(h.textContent.trim());
      },
    );

    const stats = [
      {
        value: document.querySelectorAll("#certificates .card").length,
        label: TEXT.certificates,
      },
      {
        value: document.querySelectorAll(".project-card:not(.project-card-empty)").length,
        label: TEXT.projects,
      },
      {
        value: languagesHeading
          ? languagesHeading.parentElement.querySelectorAll(".card").length
          : 0,
        label: TEXT.languages,
      },
    ].filter(function (s) {
      return s.value > 0;
    });

    if (!stats.length) return;

    const row = document.createElement("div");
    row.className = "hero-stats";
    stats.forEach(function (s) {
      const box = document.createElement("div");
      box.className = "hero-stat";
      box.innerHTML = '<strong data-target="' + s.value + '">0</strong><span>' + s.label + "</span>";
      row.appendChild(box);
    });

    const buttons = hero.querySelector(".hero-buttons");
    (buttons || hero.lastElementChild).insertAdjacentElement("afterend", row);

    function countUp() {
      row.querySelectorAll("strong").forEach(function (el) {
        const target = Number(el.dataset.target);
        if (reduceMotion) {
          el.textContent = target + "+";
          return;
        }
        const start = performance.now();
        const duration = 1400;
        (function frame(now) {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + (p === 1 ? "+" : "");
          if (p < 1) requestAnimationFrame(frame);
        })(start);
      });
    }

    // Wait for the welcome screen to finish so the count is visible.
    if (document.body.classList.contains("loaded")) {
      countUp();
    } else {
      const watcher = new MutationObserver(function () {
        if (document.body.classList.contains("loaded")) {
          watcher.disconnect();
          countUp();
        }
      });
      watcher.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    }
  }

  /* ---------- Skill bars fill up when visible ---------- */

  function initSkillBars() {
    const fills = document.querySelectorAll("section .progress-fill");

    fills.forEach(function (fill) {
      const target = fill.style.width;
      fill.dataset.target = target;

      if (!reduceMotion) fill.style.width = "0%";
    });

    if (reduceMotion) return;

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.style.width = entry.target.dataset.target;
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.4 },
    );

    fills.forEach(function (fill) {
      io.observe(fill);
    });
  }

  /* ---------- Reveal on scroll ---------- */

  function initReveal() {
    if (reduceMotion) return;

    const items = document.querySelectorAll(
      "section:not(#projects-trigger) > h2, .skills-subheading, section .card, .message-intro",
    );

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("in");
          // Clear the stagger delay afterwards so hover effects stay instant.
          setTimeout(function () {
            el.style.transitionDelay = "";
          }, 900);
          io.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    items.forEach(function (el) {
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
      const index = Math.max(0, siblings.indexOf(el));
      el.style.transitionDelay = Math.min(index, 6) * 70 + "ms";
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  /* ---------- Card spotlight + 3D tilt ---------- */

  function initSpotlight() {
    if (!window.matchMedia("(hover: hover)").matches) return;

    const SELECTOR = ".card, .project-card";
    let active = null;

    function reset(el) {
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
    }

    document.addEventListener(
      "pointermove",
      function (event) {
        const card = event.target.closest ? event.target.closest(SELECTOR) : null;

        if (active && active !== card) reset(active);
        active = card;
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty("--mx", x + "px");
        card.style.setProperty("--my", y + "px");

        if (reduceMotion || card.classList.contains("message-box")) return;
        const max = 6;
        card.style.setProperty("--ry", ((x / rect.width - 0.5) * max).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - y / rect.height) * max).toFixed(2) + "deg");
      },
      { passive: true },
    );
  }

  /* ---------- Spinning gradient ring around the profile photo ---------- */

  function initAvatarRing() {
    const img = document.querySelector(".hero > img");
    if (!img) return;
    const ring = document.createElement("div");
    ring.className = "avatar-ring";
    img.parentNode.insertBefore(ring, img);
    ring.appendChild(img);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initScrollProgress();
    initBackToTop();
    initScrollSpy();
    initAvatarRing();
    initHeroExtras();
    initSkillBars();
    initReveal();
    initSpotlight();
  });
})();
