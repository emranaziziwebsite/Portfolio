import { prefersReducedMotion } from "./motion-prefs";

const TYPE_SPEED_MS = 26;
const GLITCH_AT_MS = 900;
const READY_AT_MS = 1150;
const LEAVE_AT_MS = 1700;
const FADE_MS = 500;

/** Short branded intro: types the welcome text, flashes "System Ready", fades out. */
export function initWelcomeScreen(): void {
  const screen = document.getElementById("welcome-screen");
  const textEl = document.getElementById("welcome-text");
  if (!screen || !textEl) return;

  const finish = (): void => {
    screen.remove();
    document.body.classList.remove("is-loading");
    document.body.classList.add("loaded");
    document.dispatchEvent(new CustomEvent("site:loaded"));
  };

  const text = screen.dataset["text"] ?? "";
  const ready = screen.dataset["ready"] ?? "";

  if (prefersReducedMotion()) {
    finish();
    return;
  }

  document.body.classList.add("is-loading");

  let index = 0;
  let stopped = false;
  const type = (): void => {
    if (stopped || index >= text.length) return;
    textEl.textContent += text.charAt(index);
    index += 1;
    window.setTimeout(type, TYPE_SPEED_MS);
  };
  type();

  window.setTimeout(() => textEl.classList.add("glitch"), GLITCH_AT_MS);
  window.setTimeout(() => {
    stopped = true;
    textEl.classList.remove("glitch");
    textEl.textContent = ready;
  }, READY_AT_MS);
  window.setTimeout(() => {
    screen.classList.add("leaving");
    window.setTimeout(finish, FADE_MS);
  }, LEAVE_AT_MS);
}
