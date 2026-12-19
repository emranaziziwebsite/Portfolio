import { animate, inView } from "motion";

import { onSiteLoaded, prefersReducedMotion } from "./motion-prefs";

/* ---------- Scroll progress bar ---------- */

function initScrollProgress(): void {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;

  const update = (): void => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${ratio})`;
  };

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/* ---------- Back to top ---------- */

function initBackToTop(): void {
  const button = document.getElementById("back-to-top");
  if (!button) return;

  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  });
  window.addEventListener("scroll", () => button.classList.toggle("show", window.scrollY > 600), { passive: true });
}

/* ---------- Highlight the nav link of the section in view ---------- */

function initScrollSpy(): void {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.site-nav a[href^="#"]'));
  const targets = links
    .map((link) => document.querySelector<HTMLElement>(link.getAttribute("href") ?? ""))
    .filter((el): el is HTMLElement => el !== null);

  const update = (): void => {
    const line = window.scrollY + window.innerHeight * 0.35;
    const current = targets.filter((el) => el.offsetTop <= line).at(-1);
    links.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${current?.id}`));
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
}

/* ---------- Typing role line under the name ---------- */

function initTypingRoles(): void {
  const role = document.getElementById("hero-role");
  const typed = role?.querySelector<HTMLElement>(".typed");
  if (!role || !typed || prefersReducedMotion()) return;

  const roles = JSON.parse(role.dataset["roles"] ?? "[]") as string[];
  if (roles.length === 0) return;

  let roleIndex = 0;
  let chars = roles[0]?.length ?? 0;
  let deleting = true;

  const tick = (): void => {
    const word = roles[roleIndex] ?? "";
    if (deleting) {
      chars -= 1;
      typed.textContent = word.slice(0, chars);
      if (chars <= 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        window.setTimeout(tick, 350);
        return;
      }
      window.setTimeout(tick, 45);
      return;
    }

    chars += 1;
    typed.textContent = word.slice(0, chars);
    if (chars >= word.length) {
      deleting = true;
      window.setTimeout(tick, 1800);
      return;
    }
    window.setTimeout(tick, 85);
  };

  // The first role is already rendered in the HTML; start by deleting it.
  window.setTimeout(tick, 2200);
}

/* ---------- Count-up numbers in the hero ---------- */

function initCounters(): void {
  const counters = document.querySelectorAll<HTMLElement>("[data-count]");
  if (prefersReducedMotion()) return;

  counters.forEach((el) => (el.textContent = "0"));
  onSiteLoaded(() => {
    counters.forEach((el) => {
      const target = Number(el.dataset["count"]);
      animate(0, target, {
        duration: 1.4,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (value) => (el.textContent = String(Math.round(value))),
        onComplete: () => (el.textContent = `${target}+`),
      });
    });
  });
}

/* ---------- Skill bars fill up when they come into view ---------- */

function initSkillBars(): void {
  if (prefersReducedMotion()) return;
  const fills = document.querySelectorAll<HTMLElement>(".progress-fill[data-level]");
  fills.forEach((fill) => (fill.style.width = "0%"));

  inView(
    ".progress-fill[data-level]",
    (element) => {
      const fill = element as HTMLElement;
      fill.style.width = `${fill.dataset["level"]}%`;
    },
    { amount: 0.4 },
  );
}

/* ---------- Fade cards and headings in on scroll ---------- */

function initReveal(): void {
  if (prefersReducedMotion()) return;

  const items = document.querySelectorAll<HTMLElement>(
    ".section:not(.projects-trigger) > .section-title, .subheading, .section .card, .message-intro",
  );

  items.forEach((el) => {
    const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
    el.style.transitionDelay = `${Math.min(Math.max(0, siblings.indexOf(el)), 6) * 70}ms`;
    el.classList.add("reveal");
  });

  inView(
    items,
    (element) => {
      element.classList.add("in");
      // Clear the stagger delay afterwards so hover effects stay instant.
      window.setTimeout(() => ((element as HTMLElement).style.transitionDelay = ""), 900);
    },
    { amount: 0.12, margin: "0px 0px -40px 0px" },
  );
}

/* ---------- Mouse-follow spotlight + 3D tilt on cards ---------- */

function initCardTilt(): void {
  if (!window.matchMedia("(hover: hover)").matches) return;

  const MAX_TILT = 6;
  let active: HTMLElement | null = null;

  const reset = (el: HTMLElement): void => {
    el.style.removeProperty("--rx");
    el.style.removeProperty("--ry");
  };

  document.addEventListener(
    "pointermove",
    (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const card = target?.closest<HTMLElement>(".card, .project-card") ?? null;
      if (active && active !== card) reset(active);
      active = card;
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);

      if (prefersReducedMotion() || card.classList.contains("message-box")) return;
      card.style.setProperty("--ry", `${((x / rect.width - 0.5) * MAX_TILT).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${((0.5 - y / rect.height) * MAX_TILT).toFixed(2)}deg`);
    },
    { passive: true },
  );
}

export function initEffects(): void {
  initScrollProgress();
  initBackToTop();
  initScrollSpy();
  initTypingRoles();
  initCounters();
  initSkillBars();
  initReveal();
  initCardTilt();
}
