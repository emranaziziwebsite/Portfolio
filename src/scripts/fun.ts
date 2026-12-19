/**
 * Playful extras: cursor glow, click sparkles, side-dot navigation,
 * magnetic buttons, the experience timeline and the language rings.
 */
import { animate, inView } from "motion";

import { confetti } from "./confetti";
import { prefersReducedMotion } from "./motion-prefs";

const finePointer = (): boolean => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* Soft glow that trails the mouse and grows over links and buttons */
function initCursorGlow(): void {
  const glow = document.getElementById("cursor-glow");
  if (!glow || !finePointer() || prefersReducedMotion()) return;

  const target = { x: -200, y: -200 };
  const pos = { ...target };
  let frame = 0;

  const loop = (): void => {
    pos.x += (target.x - pos.x) * 0.18;
    pos.y += (target.y - pos.y) * 0.18;
    glow.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    frame = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.3 ? requestAnimationFrame(loop) : 0;
  };

  document.addEventListener(
    "pointermove",
    (event) => {
      target.x = event.clientX;
      target.y = event.clientY;
      glow.classList.add("on");
      const hot = event.target instanceof Element && event.target.closest("a, button, input, textarea, .card");
      glow.classList.toggle("hot", Boolean(hot));
      if (!frame) frame = requestAnimationFrame(loop);
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => glow.classList.remove("on"));
}

/* Little stars and sparkles that pop out where you click */
function initClickSparkles(): void {
  if (prefersReducedMotion()) return;
  const symbols = ["✦", "✧", "★", "♥", "•"];
  const colors = ["#38bdf8", "#818cf8", "#c084fc", "#f472b6", "#facc15"];

  document.addEventListener("pointerdown", (event) => {
    if (event.target instanceof Element && event.target.closest("input, textarea, .chat-panel, #avatar")) return;
    for (let i = 0; i < 7; i++) {
      const spark = document.createElement("span");
      spark.className = "sparkle";
      spark.textContent = symbols[i % symbols.length]!;
      spark.style.left = `${event.clientX}px`;
      spark.style.top = `${event.clientY}px`;
      spark.style.color = colors[i % colors.length]!;
      document.body.append(spark);
      const angle = (Math.PI * 2 * i) / 7 + Math.random() * 0.5;
      const distance = 30 + Math.random() * 30;
      void animate(
        spark,
        {
          x: [0, Math.cos(angle) * distance],
          y: [0, Math.sin(angle) * distance],
          scale: [0.4, 1.1, 0],
          opacity: [1, 1, 0],
          rotate: [0, 160],
        },
        { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
      ).then(() => spark.remove());
    }
  });
}

/* Dots on the right edge: highlight the section in view */
function initSideDots(): void {
  const dots = Array.from(document.querySelectorAll<HTMLAnchorElement>(".side-dots a"));
  const sections = dots
    .map((dot) => document.querySelector<HTMLElement>(dot.getAttribute("href") ?? ""))
    .filter((el): el is HTMLElement => el !== null);

  const update = (): void => {
    const line = window.scrollY + window.innerHeight * 0.4;
    const current = sections.filter((el) => el.offsetTop <= line).at(-1);
    dots.forEach((dot) => dot.classList.toggle("active", dot.getAttribute("href") === `#${current?.id}`));
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

/* Buttons lean towards the mouse */
function initMagnetic(): void {
  if (!finePointer() || prefersReducedMotion()) return;
  document.querySelectorAll<HTMLElement>(".hero-buttons .btn, .footer-social a, .send-btn").forEach((el) => {
    el.addEventListener("pointermove", (event) => {
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.25;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.35;
      el.style.translate = `${x}px ${y}px`;
    });
    el.addEventListener("pointerleave", () => (el.style.translate = ""));
  });
}

/* The timeline line fills up as you scroll through it */
function initTimeline(): void {
  const timeline = document.getElementById("timeline");
  const fill = timeline?.querySelector<HTMLElement>(".timeline-fill");
  if (!timeline || !fill) return;

  const update = (): void => {
    const rect = timeline.getBoundingClientRect();
    const progress = (window.innerHeight * 0.6 - rect.top) / rect.height;
    fill.style.transform = `scaleY(${Math.min(1, Math.max(0, progress))})`;
    timeline.querySelectorAll<HTMLElement>(".timeline-item").forEach((item) => {
      item.classList.toggle("lit", item.getBoundingClientRect().top < window.innerHeight * 0.6);
    });
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/* Language rings fill when they scroll into view */
function initLanguageRings(): void {
  const rings = document.querySelectorAll<HTMLElement>(".lang-ring");
  if (prefersReducedMotion()) {
    rings.forEach((ring) => ring.classList.add("filled"));
    return;
  }
  inView(rings, (ring) => ring.classList.add("filled"), { amount: 0.5 });
}

/* Secret: type the Konami code (↑↑↓↓←→←→BA) for a party */
function initEasterEgg(): void {
  const code = [
    "ArrowUp",
    "ArrowUp",
    "ArrowDown",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "ArrowLeft",
    "ArrowRight",
    "b",
    "a",
  ];
  let index = 0;
  document.addEventListener("keydown", (event) => {
    index = event.key === code[index] ? index + 1 : event.key === code[0] ? 1 : 0;
    if (index === code.length) {
      index = 0;
      confetti({ count: 220 });
    }
  });
}

export function initFun(): void {
  initCursorGlow();
  initClickSparkles();
  initSideDots();
  initMagnetic();
  initTimeline();
  initLanguageRings();
  initEasterEgg();
}
