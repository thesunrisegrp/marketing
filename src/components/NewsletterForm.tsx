"use client";

import { useState } from "react";
import { site } from "@/lib/site";

/** Until an email service is connected, sign-ups open a pre-filled email. */
export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  return (
    <form
      className={`mt-6 flex max-w-sm items-end gap-4 border-b ${dark ? "border-white/60" : "border-ink"}`}
      onSubmit={(e) => {
        e.preventDefault();
        window.location.href = `mailto:${site.email}?subject=${encodeURIComponent("Newsletter sign-up")}&body=${encodeURIComponent(`Please add ${email} to the Aurevane list.`)}`;
      }}
    >
      <label className="sr-only" htmlFor="nl-email">
        Email address
      </label>
      <input
        id="nl-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email address"
        className={`h-12 flex-1 bg-transparent text-sm outline-none ${dark ? "placeholder:text-white/50" : "placeholder:text-muted"}`}
      />
      <button type="submit" className="label-caps h-12">
        Subscribe
      </button>
    </form>
  );
}
