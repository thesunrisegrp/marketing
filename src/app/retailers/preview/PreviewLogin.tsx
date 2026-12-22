"use client";

import { useRouter } from "next/navigation";
import { LoginForm } from "../LoginForm";
import {
  check,
  examples,
  PREVIEW_OWNER,
  PREVIEW_PASSWORD,
  writeWho,
} from "./store";

/** The sign-in of the review copy, with the example logins beside it. */
export function PreviewLogin() {
  const router = useRouter();
  return (
    <>
      <LoginForm
        action={async (_before, form) => {
          const who = await check(
            String(form.get("id") ?? ""),
            String(form.get("password") ?? ""),
          );
          if (!who)
            return { error: "That login ID and password do not match." };
          writeWho(who);
          router.push(
            who.role === "owner" ? "/retailers/manage" : "/retailers/portal",
          );
          return {};
        }}
      />
      <div className="mt-6 bg-champagne p-5 text-sm leading-relaxed">
        <p className="font-medium">To try it in this preview</p>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
          <dt className="text-muted">You, the owner</dt>
          <dd>{PREVIEW_OWNER}</dd>
          <dt className="text-muted">A retailer</dt>
          <dd>
            {examples.map((r, i) => (
              <span key={r.id} className="whitespace-nowrap">
                {i ? "or " : ""}
                {r.id}{" "}
              </span>
            ))}
          </dd>
          <dt className="text-muted">Password for all</dt>
          <dd>{PREVIEW_PASSWORD}</dd>
        </dl>
        <p className="mt-3 text-muted">
          Logins you issue here work in this browser only. The live site has
          none of these.
        </p>
      </div>
    </>
  );
}
