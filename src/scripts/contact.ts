import emailjs from "@emailjs/browser";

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

/** Sends the contact form through EmailJS (fields: name, email, message). */
export function initContactForm(): void {
  const form = document.getElementById("contact-form");
  if (!(form instanceof HTMLFormElement)) return;

  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const { success = "", failure = "", sending = "" } = form.dataset;

  emailjs.init({ publicKey: EMAILJS.publicKey });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const label = button?.textContent ?? "";

    if (button) {
      button.disabled = true;
      button.textContent = sending;
    }

    try {
      await emailjs.send(EMAILJS.serviceId, EMAILJS.templateId, {
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        message: String(data.get("message") ?? ""),
      });
      alert(success);
      form.reset();
    } catch (error) {
      console.error("EmailJS error:", error);
      alert(failure);
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = label;
      }
    }
  });
}
