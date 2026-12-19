/** Hero extras: time-of-day greeting, live Berlin clock, and a confetti avatar. */
import { confetti } from "./confetti";

const TIME_ZONE = "Europe/Berlin";

function berlinHour(): number {
  return Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: TIME_ZONE }).format(new Date()),
  );
}

function initGreeting(): void {
  const chip = document.getElementById("hello-chip");
  const label = chip?.querySelector(".hello-text");
  if (!chip || !label) return;
  const greetings = JSON.parse(chip.dataset["greetings"] ?? "{}") as Record<string, string>;
  const hour = berlinHour();
  const key =
    hour >= 5 && hour < 12
      ? "morning"
      : hour < 17 && hour >= 12
        ? "afternoon"
        : hour >= 17 && hour < 22
          ? "evening"
          : "night";
  label.textContent = greetings[key] ?? greetings["default"] ?? "";
}

function initClock(): void {
  const clock = document.getElementById("berlin-clock");
  if (!clock) return;
  const format = new Intl.DateTimeFormat(document.documentElement.lang, {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  });
  const tick = (): void => {
    const now = new Date();
    clock.textContent = format.format(now);
    clock.setAttribute("datetime", now.toISOString());
  };
  tick();
  window.setInterval(tick, 15_000);
}

function initAvatarConfetti(): void {
  const avatar = document.getElementById("avatar");
  avatar?.addEventListener("click", (event) => {
    avatar.classList.remove("boop");
    void avatar.offsetWidth; // restart the animation
    avatar.classList.add("boop");
    confetti({ x: event.clientX, y: event.clientY, count: 70, shapes: ["heart", "star", "circle"] });
  });
}

export function initHero(): void {
  initGreeting();
  initClock();
  initAvatarConfetti();
}
