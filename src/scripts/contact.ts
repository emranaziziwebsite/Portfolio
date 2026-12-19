import emailjs from "@emailjs/browser";

import { confetti } from "./confetti";

/**
 * EmailJS settings — the same service, template and public key as before.
 * The public key is safe in client code: it can only send through the
 * templates configured in the EmailJS dashboard.
 */
const EMAILJS = {
  publicKey: "OXIbW1VaI8_XMNL_x",
  serviceId: "service_nr9bbxk",
  templateId: "template_293m1ko",
} as const;

/** Shows a small notification at the bottom of the screen. */
function showToast(message: string, kind: "success" | "error"): void {
  const toast = document.getElementById("toast");
  const text = toast?.querySelector(".toast-text");
  const icon = toast?.querySelector(".toast-icon");
  if (!toast || !text || !icon) {
    alert(message);
    return;
  }
  text.textContent = message;
  icon.textContent = kind === "success" ? "🎉" : "😕";
  toast.className = `toast show ${kind}`;
  window.clearTimeout(Number(toast.dataset["timer"]));
  toast.dataset["timer"] = String(window.setTimeout(() => toast.classList.remove("show"), 4500));
}

/** Sends the contact form through EmailJS (fields: name, email, message). */
export function initContactForm(): void {
  const form = document.getElementById("contact-form");
  if (!(form instanceof HTMLFormElement)) return;

  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const label = button?.querySelector(".btn-label");
  const { success = "", failure = "", sending = "" } = form.dataset;

  emailjs.init({ publicKey: EMAILJS.publicKey });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const original = label?.textContent ?? "";

    if (button) button.disabled = true;
    if (label) label.textContent = sending;
    button?.classList.add("sending");

    try {
      await emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, {
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        message: String(data.get("message") ?? ""),
      });
      showToast(success, "success");
      const rect = button?.getBoundingClientRect();
      confetti(rect ? { x: rect.left + rect.width / 2, y: rect.top } : {});
      form.reset();
    } catch (error) {
      console.error("EmailJS error:", error);
      showToast(failure, "error");
    } finally {
      button?.classList.remove("sending");
      if (button) button.disabled = false;
      if (label) label.textContent = original;
    }
  });
}
