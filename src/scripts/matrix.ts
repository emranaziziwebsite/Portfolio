import { prefersReducedMotion } from "./motion-prefs";

const LETTERS = "Emran Azizi 001".split("");
const FONT_SIZE = 13;
const FRAME_MS = 80;
const RESET_EVERY_MS = 120_000;

/** Falling-text background drawn on a canvas. */
export function initMatrixBackground(): void {
  const canvas = document.getElementById("matrix-canvas");
  if (!(canvas instanceof HTMLCanvasElement) || prefersReducedMotion()) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let drops: number[] = [];

  const columnsFor = (width: number): number => Math.floor(width / FONT_SIZE);
  const resetDrops = (): void => {
    drops = Array.from({ length: columnsFor(canvas.width) }, () => 1);
  };

  const resize = (): void => {
    const { innerWidth: width, innerHeight: height } = window;
    if (canvas.width === width && canvas.height === height) return;

    // Mobile browsers resize on scroll (address bar), so only rebuild the
    // columns when the width really changes.
    const before = drops.length;
    canvas.width = width;
    canvas.height = height;
    if (columnsFor(width) !== before) resetDrops();
  };

  const draw = (): void => {
    if (document.hidden) return;
    ctx.fillStyle = "rgba(0,0,0,0.03)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(56,189,248,0.16)";
    ctx.font = `${FONT_SIZE}px monospace`;

    drops.forEach((drop, i) => {
      const letter = LETTERS[Math.floor(Math.random() * LETTERS.length)] ?? "";
      ctx.fillText(letter, i * FONT_SIZE, drop * FONT_SIZE);
      drops[i] = drop * FONT_SIZE > canvas.height && Math.random() > 0.98 ? 0 : drop + 1;
    });
  };

  resize();
  window.addEventListener("resize", resize);
  window.setInterval(draw, FRAME_MS);
  window.setInterval(resetDrops, RESET_EVERY_MS);
}
