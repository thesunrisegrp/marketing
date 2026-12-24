"use client";

import { useState } from "react";
import { asset } from "@/lib/asset";

export type NewLogin = { id: string; password: string; company: string };

/** The new login, shown once, with a message the owner can pass on. */
export function NewLoginCard({
  login: { id, password, company },
  close,
}: {
  login: NewLogin;
  close: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const message = [
    `Welcome to Aurevane, ${company}. Your personal retailer login:`,
    "",
    `${window.location.origin}${asset("/retailers")}`,
    `Login ID: ${id}`,
    `Password: ${password}`,
  ].join("\n");
  const text = encodeURIComponent(message);

  return (
    <section className="mt-10 bg-maroon-deep p-7 text-white sm:p-10">
      <h2 className="font-display text-3xl">The login for {company}</h2>
      <dl className="mt-7 grid gap-x-12 gap-y-6 sm:grid-cols-[auto_1fr]">
        <div>
          <dt className="text-sm text-white/65">Login ID</dt>
          <dd className="mt-1 select-all text-2xl tracking-wide">{id}</dd>
        </div>
        <div>
          <dt className="text-sm text-white/65">Password</dt>
          <dd className="mt-1 select-all text-2xl tracking-wide">{password}</dd>
        </div>
      </dl>
      <p className="mt-6 max-w-xl leading-relaxed text-white/75">
        The password is shown only now, and we do not keep it. If it is lost,
        make a new one here.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-light"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(message);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? "Copied" : "Copy as a message"}
        </button>
        <a
          href={`https://wa.me/?text=${text}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost-light"
        >
          Send by WhatsApp
        </a>
        <a
          href={`mailto:?subject=${encodeURIComponent("Your Aurevane retailer login")}&body=${text}`}
          className="btn btn-ghost-light"
        >
          Send by email
        </a>
        <button
          type="button"
          onClick={close}
          className="px-3 text-sm underline underline-offset-4"
        >
          Done
        </button>
      </div>
    </section>
  );
}
