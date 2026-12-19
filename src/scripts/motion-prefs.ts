/** True when the visitor asked their system for less motion. */
export const prefersReducedMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fires once the welcome screen has finished (body gets the "loaded" class). */
export function onSiteLoaded(callback: () => void): void {
  if (document.body.classList.contains("loaded")) {
    callback();
    return;
  }
  document.addEventListener("site:loaded", () => callback(), { once: true });
}
