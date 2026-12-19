/** How long after opening to ignore close gestures (stops the opening scroll's momentum from closing it). */
const OPEN_SETTLE_MS = 600;
/** Wheel movement needed at the panel's top/bottom edge before it closes. */
const WHEEL_CLOSE_THRESHOLD = 140;
/** Swipe distance needed at the panel's top/bottom edge before it closes. */
const TOUCH_CLOSE_THRESHOLD = 60;

/**
 * Full-screen project dashboard: opens when the Projects section fills the
 * screen, closes with the ✕ button, Escape, a nav link, or by scrolling
 * past its top (back up) or bottom (on to Contact).
 */
export function initProjectsPanel(): void {
  const trigger = document.getElementById("projects-trigger");
  const panel = document.getElementById("projects-screen");
  const closeBtn = document.getElementById("projects-close");
  if (!trigger || !panel) return;

  let isOpen = false;
  let openedAt = 0;
  let wheelTotal = 0;
  let wheelReset = 0;
  let touchStartY = 0;

  const justOpened = (): boolean => Date.now() - openedAt < OPEN_SETTLE_MS;
  const atTop = (): boolean => panel.scrollTop <= 0;
  const atBottom = (): boolean => panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2;

  const open = (): void => {
    if (isOpen) return;
    isOpen = true;
    openedAt = Date.now();
    wheelTotal = 0;
    panel.classList.add("show");
    document.body.classList.add("projects-open");
    if (closeBtn) {
      closeBtn.classList.add("show", "pulse");
      window.setTimeout(() => closeBtn.classList.remove("pulse"), 2300);
    }
  };

  const close = (): void => {
    if (!isOpen) return;
    isOpen = false;
    wheelTotal = 0;
    panel.classList.remove("show");
    document.body.classList.remove("projects-open");
    closeBtn?.classList.remove("show", "pulse");
  };

  const goToContact = (): void => {
    window.setTimeout(() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }), 300);
  };

  new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) open();
    },
    { threshold: 0.9 },
  ).observe(trigger);

  closeBtn?.addEventListener("click", close);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
  document.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]').forEach((link) => {
    link.addEventListener("click", close);
  });

  panel.addEventListener(
    "wheel",
    (event) => {
      if (!isOpen || justOpened()) return;
      const closingUp = event.deltaY < 0 && atTop();
      const closingDown = event.deltaY > 0 && atBottom();
      if (!closingUp && !closingDown) {
        wheelTotal = 0;
        return;
      }

      wheelTotal += Math.abs(event.deltaY);
      window.clearTimeout(wheelReset);
      wheelReset = window.setTimeout(() => (wheelTotal = 0), 400);
      if (wheelTotal < WHEEL_CLOSE_THRESHOLD) return;

      close();
      if (closingDown) goToContact();
    },
    { passive: true },
  );

  panel.addEventListener(
    "touchstart",
    (event) => {
      touchStartY = event.touches[0]?.clientY ?? 0;
    },
    { passive: true },
  );

  panel.addEventListener(
    "touchmove",
    (event) => {
      if (!isOpen || justOpened()) return;
      event.stopPropagation();
      const distance = (event.touches[0]?.clientY ?? 0) - touchStartY;
      if (distance > TOUCH_CLOSE_THRESHOLD && atTop()) {
        close();
      } else if (distance < -TOUCH_CLOSE_THRESHOLD && atBottom()) {
        close();
        goToContact();
      }
    },
    { passive: true },
  );
}
