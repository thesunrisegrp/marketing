"use client";

import { useActionState } from "react";
import type { LoginState } from "./actions";

/** One sign-in for the owner and for retailers: the login ID tells them apart. */
export function LoginForm({
  action,
}: {
  action: (before: LoginState, form: FormData) => Promise<LoginState>;
}) {
  const [state, submit, pending] = useActionState(action, {});
  return (
    <form action={submit} className="space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm">Login ID</span>
        <input
          name="id"
          required
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          className="field"
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-sm">Password</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="field"
        />
      </label>
      {state.error && (
        <p className="text-sm text-maroon" role="alert">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary w-full disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
