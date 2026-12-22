"use client";

import { MessageCircle, Send } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { site } from "@/lib/site";

type Kind = "Bespoke" | "Trade" | "General";

/** Chosen for visitors who come to the form from a link that ends in #book. */
const APPOINTMENT = "Book a video appointment";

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
    "Price of a piece",
    "Product question",
    "Order or delivery",
    "Returns or repairs",
    APPOINTMENT,
    "Something else",
  ],
};

const empty = {
  name: "",
  email: "",
  phone: "",
  company: "",
  country: "",
  budget: "",
  taxId: "",
  store: "",
  message: "",
};
type FieldName = keyof typeof empty;

/** One labelled field. Required ones carry a star and say so when left empty. */
function Field({
  label,
  required,
  hint,
  error,
  wide,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  wide?: boolean;
  children: (id: string, describedBy?: string) => React.ReactNode;
}) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="mb-2 block text-[0.82rem] text-ink">
        {label}{" "}
        {required ? (
          <span className="text-maroon" aria-hidden>
            *
          </span>
        ) : (
          <span className="text-muted">(optional)</span>
        )}
      </label>
      {children(id, note ? `${id}-note` : undefined)}
      {note && (
        <p
          id={`${id}-note`}
          className={`mt-1.5 text-[0.78rem] ${error ? "text-maroon" : "text-muted"}`}
        >
          {note}
        </p>
      )}
    </div>
  );
}

/**
 * Sends the enquiry through the visitor's email app or WhatsApp. An email
 * address is required either way, so that we can always reply. No data is
 * stored on our servers. Swap for a form API (e.g. Resend) when ready.
 */
export function EnquiryForm({ kind = "General" }: { kind?: Kind }) {
  const [form, setForm] = useState(empty);
  const [topic, setTopic] = useState(topics[kind][0]);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [sent, setSent] = useState<"email" | "whatsapp" | null>(null);

  useEffect(() => {
    const choose = () => {
      if (kind === "General" && window.location.hash === "#book") {
        setTopic(APPOINTMENT);
      }
    };
    choose();
    window.addEventListener("hashchange", choose);
    return () => window.removeEventListener("hashchange", choose);
  }, [kind]);

  /** Props shared by every text field. */
  const field = (name: FieldName, message: string) => ({
    className: `field ${errors[name] ? "border-maroon" : ""}`,
    value: form[name],
    "aria-invalid": errors[name] ? true : undefined,
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      const { value } = e.target;
      setForm((x) => ({ ...x, [name]: value }));
      if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
    },
    onInvalid: () => setErrors((x) => ({ ...x, [name]: message })),
  });

  const body = () =>
    [
      `${kind} enquiry: ${topic}`,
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

  if (sent) {
    return (
      <div className="mt-4 bg-maroon-soft p-6 leading-relaxed text-ink">
        Thank you. Your message is ready in{" "}
        {sent === "email" ? "your email app" : "WhatsApp"}; press send there and
        we will reply to {form.email} within{" "}
        {kind === "Trade" ? "two working days" : "one business day"}. You can
        also call us on {site.phone}.
      </div>
    );
  }

  return (
    <form
      className="mt-6 grid gap-x-4 gap-y-5 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const { submitter } = e.nativeEvent as SubmitEvent;
        const via =
          (submitter as HTMLButtonElement | null)?.value === "whatsapp"
            ? "whatsapp"
            : "email";
        if (via === "whatsapp") {
          window.open(
            `${site.whatsappHref}?text=${encodeURIComponent(body())}`,
            "_blank",
            "noopener,noreferrer",
          );
        } else {
          window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`${kind} enquiry from ${form.name}`)}&body=${encodeURIComponent(body())}`;
        }
        setSent(via);
      }}
    >
      <Field label="Full name" required error={errors.name}>
        {(id, note) => (
          <input
            {...field("name", "Please add your name.")}
            id={id}
            aria-describedby={note}
            required
            autoComplete="name"
          />
        )}
      </Field>
      <Field
        label="Email"
        required
        hint="We reply to this address."
        error={errors.email}
      >
        {(id, note) => (
          <input
            {...field(
              "email",
              "Please add a full email address, such as name@example.com.",
            )}
            id={id}
            aria-describedby={note}
            required
            type="email"
            // A full address, so that a reply can reach it.
            pattern="[^@\s]+@[^@\s]+\.[^@\s]{2,}"
            autoComplete="email"
            inputMode="email"
          />
        )}
      </Field>
      <Field label="Phone or WhatsApp">
        {(id) => (
          <input
            {...field("phone", "")}
            id={id}
            type="tel"
            autoComplete="tel"
          />
        )}
      </Field>
      {kind === "Trade" && (
        <Field label="Company or store name" required error={errors.company}>
          {(id, note) => (
            <input
              {...field("company", "Please add your company or store name.")}
              id={id}
              aria-describedby={note}
              required
              autoComplete="organization"
            />
          )}
        </Field>
      )}
      <Field label="Country" required={kind === "Trade"} error={errors.country}>
        {(id, note) => (
          <input
            {...field("country", "Please add your country.")}
            id={id}
            aria-describedby={note}
            required={kind === "Trade"}
            autoComplete="country-name"
          />
        )}
      </Field>
      {kind === "Trade" && (
        <>
          <Field label="Tax, VAT or resale number">
            {(id) => <input {...field("taxId", "")} id={id} />}
          </Field>
          <Field
            label="Store website or Instagram"
            required
            wide
            error={errors.store}
          >
            {(id, note) => (
              <input
                {...field("store", "Please add a link to your store.")}
                id={id}
                aria-describedby={note}
                required
                autoComplete="url"
              />
            )}
          </Field>
        </>
      )}
      <Field label="What is it about?" required wide={kind === "General"}>
        {(id) => (
          <select
            id={id}
            className="field"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            {topics[kind].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        )}
      </Field>
      {kind !== "General" && (
        <Field label={kind === "Trade" ? "Expected monthly volume" : "Budget"}>
          {(id) => <input {...field("budget", "")} id={id} />}
        </Field>
      )}
      <Field label="Your message" required wide error={errors.message}>
        {(id, note) => (
          <textarea
            {...field("message", "Please write a few words.")}
            id={id}
            aria-describedby={note}
            required
            rows={5}
            placeholder={
              kind === "Trade"
                ? "Your store, and what you would like to stock"
                : "The piece, the occasion, or a time that suits you"
            }
          />
        )}
      </Field>
      <button type="submit" value="email" className="btn btn-primary">
        <Send className="h-4 w-4" aria-hidden /> Send by email
      </button>
      <button type="submit" value="whatsapp" className="btn btn-outline">
        <MessageCircle className="h-4 w-4" aria-hidden /> Send on WhatsApp
      </button>
      <p className="text-[0.78rem] text-muted sm:col-span-2">
        Fields marked <span className="text-maroon">*</span> are required.
      </p>
    </form>
  );
}
