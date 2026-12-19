import { prefersReducedMotion } from "./motion-prefs";

const TYPE_SPEED_MS = 32;
const STEP_GAP_MS = 110;
const READY_HOLD_MS = 250;
const FADE_MS = 450;

/**
 * Short developer-style intro (about 2 seconds): a terminal types
 * `npm run emran`, prints a few build steps, then zooms open onto the site.
 */
export function initWelcomeScreen(): void {
  const screen = document.getElementById("welcome-screen");
  const cmd = document.getElementById("term-cmd");
  if (!screen || !cmd) return;

  const finish = (): void => {
    screen.remove();
    document.body.classList.remove("is-loading");
    document.body.classList.add("loaded");
    document.dispatchEvent(new CustomEvent("site:loaded"));
  };

  if (prefersReducedMotion()) {
    finish();
    return;
  }

  document.body.classList.add("is-loading");
  const command = cmd.dataset["cmd"] ?? "";
  const steps = [...screen.querySelectorAll<HTMLElement>(".term-step")];

  const showSteps = (): void => {
    screen.classList.add("typed");
    steps.forEach((step, i) => window.setTimeout(() => step.classList.add("shown"), (i + 1) * STEP_GAP_MS));
    const done = (steps.length + 1) * STEP_GAP_MS + READY_HOLD_MS;
    window.setTimeout(() => {
      screen.classList.add("leaving");
      window.setTimeout(finish, FADE_MS);
    }, done);
  };

  let index = 0;
  const type = (): void => {
    if (index >= command.length) {
      window.setTimeout(showSteps, 120);
      return;
    }
    cmd.textContent += command.charAt(index);
    index += 1;
    window.setTimeout(type, TYPE_SPEED_MS);
  };
  window.setTimeout(type, 150);
}
