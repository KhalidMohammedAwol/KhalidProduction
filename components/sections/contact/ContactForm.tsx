"use client";

import { useState } from "react";
import { ui } from "../../../lib/ui";

type Status = "idle" | "sending" | "success" | "stored" | "error";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          data && typeof data.error === "string" ? data.error : "Submission failed",
        );
      }
      setStatus(data && data.delivered === false ? "stored" : "success");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <h2 className="contact-form__heading display">{ui.contactForm.heading}</h2>

      <div className="contact-form__row">
        <label className="contact-form__field">
          <span className="mono">{ui.contactForm.nameLabel}</span>
          <input
            type="text"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={100}
            autoComplete="name"
          />
        </label>
        <label className="contact-form__field">
          <span className="mono">{ui.contactForm.emailLabel}</span>
          <input
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            maxLength={200}
            autoComplete="email"
          />
        </label>
      </div>

      <label className="contact-form__field">
        <span className="mono">{ui.contactForm.messageLabel}</span>
        <textarea
          name="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
          maxLength={5000}
          rows={5}
          placeholder={ui.contactForm.messagePlaceholder}
        />
      </label>

      <button
        type="submit"
        className="contact-form__submit outline-button"
        disabled={status === "sending"}
      >
        {status === "sending" ? ui.contactForm.sendingLabel : ui.contactForm.submitLabel}
      </button>

      {status === "success" && (
        <p className="contact-form__status contact-form__status--ok" role="status">
          {ui.contactForm.success}
        </p>
      )}
      {status === "stored" && (
        <p className="contact-form__status contact-form__status--ok" role="status">
          {ui.contactForm.stored}
        </p>
      )}
      {status === "error" && (
        <p className="contact-form__status contact-form__status--error" role="status">
          {ui.contactForm.error}
        </p>
      )}
    </form>
  );
}
