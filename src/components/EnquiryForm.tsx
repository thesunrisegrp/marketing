"use client";

import { MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { site } from "@/lib/site";

type Kind = "Bespoke" | "Trade" | "General";

const topics: Record<Kind, string[]> = {
  Bespoke: [
    "Engagement ring",
    "Wedding band",
    "Earrings",
    "Necklace or pendant",
    "Bracelet",
    "Remodel an heirloom",
    "Something else",
  ],
  Trade: [
    "Wholesale catalogue",
    "Private label / OEM",
    "Loose diamonds & gemstones",
    "Custom production run",
    "Something else",
  ],
  General: [
    "Product question",
    "Order or delivery",
    "Returns or repairs",
    "Book a consultation",
    "Something else",
  ],
};

/**
 * Sends the enquiry through the visitor's email app (or WhatsApp). No data is
 * stored on our servers. Swap for a form API (e.g. Resend) when ready.
 */
export function EnquiryForm({ kind = "General" }: { kind?: Kind }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    country: "",
    topic: topics[kind][0],
    budget: "",
    taxId: "",
    store: "",
    message: "",
  });
  const [done, setDone] = useState(false);
  const set =
    (k: keyof typeof form) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) =>
      setForm({ ...form, [k]: e.target.value });

  const body = () =>
    [
      `${kind} enquiry: ${form.topic}`,
      "",
      form.message,
      "",
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      form.phone && `Phone: ${form.phone}`,
      form.company && `Company: ${form.company}`,
      form.country && `Country: ${form.country}`,
      form.taxId && `Tax / resale number: ${form.taxId}`,
      form.store && `Store website or Instagram: ${form.store}`,
      form.budget &&
        `${kind === "Trade" ? "Expected volume" : "Budget"}: ${form.budget}`,
    ]
      .filter(Boolean)
      .join("\n");

  if (done) {
    return (
      <div className="mt-4 bg-maroon-soft p-5 text-sm text-ink">
        Thank you. Your message is ready in your email app; press send and we
        will reply within{" "}
        {kind === "Trade" ? "two working days" : "one business day"}. You can
        also reach us on{" "}
        <a href={site.whatsappHref} className="underline">
          WhatsApp
        </a>{" "}
        or at {site.phone}.
      </div>
    );
  }

  return (
    <form
      className="mt-4 grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`${kind} enquiry from ${form.name}`)}&body=${encodeURIComponent(body())}`;
        setDone(true);
      }}
    >
      <input
        required
        className="field"
        placeholder="Full name"
        autoComplete="name"
        value={form.name}
        onChange={set("name")}
      />
      <input
        required
        type="email"
        className="field"
        placeholder="Email"
        autoComplete="email"
        value={form.email}
        onChange={set("email")}
      />
      <input
        type="tel"
        className="field"
        placeholder="Phone / WhatsApp"
        autoComplete="tel"
        value={form.phone}
        onChange={set("phone")}
      />
      {kind === "Trade" ? (
        <input
          required
          className="field"
          placeholder="Company / store name"
          autoComplete="organization"
          value={form.company}
          onChange={set("company")}
        />
      ) : (
        <input
          className="field"
          placeholder="Country"
          autoComplete="country-name"
          value={form.country}
          onChange={set("country")}
        />
      )}
      {kind === "Trade" && (
        <>
          <input
            required
            className="field"
            placeholder="Country"
            autoComplete="country-name"
            value={form.country}
            onChange={set("country")}
          />
          <input
            className="field"
            placeholder="Tax, VAT or resale number"
            value={form.taxId}
            onChange={set("taxId")}
          />
          <input
            required
            className="field sm:col-span-2"
            placeholder="Store website or Instagram"
            autoComplete="url"
            value={form.store}
            onChange={set("store")}
          />
        </>
      )}
      <select
        className="field"
        value={form.topic}
        onChange={set("topic")}
        aria-label="Topic"
      >
        {topics[kind].map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
      {kind !== "General" && (
        <input
          className="field sm:col-span-2"
          placeholder={
            kind === "Trade"
              ? "Expected monthly volume (optional)"
              : "Budget (optional)"
          }
          value={form.budget}
          onChange={set("budget")}
        />
      )}
      <textarea
        required
        className="field min-h-28 sm:col-span-2"
        placeholder={
          kind === "Trade"
            ? "Tell us about your store and what you would like to stock"
            : "Tell us what you have in mind"
        }
        value={form.message}
        onChange={set("message")}
      />
      <button type="submit" className="btn btn-primary">
        <Send className="h-4 w-4" aria-hidden /> Send
      </button>
      <a
        href={`${site.whatsappHref}?text=${encodeURIComponent(body())}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-outline"
      >
        <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
      </a>
    </form>
  );
}
