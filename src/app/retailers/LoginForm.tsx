"use client";

import { useActionState } from "react";
import { type LoginState, login } from "./actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(
    login,
    {},
  );
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? "/retailers/portal"} />
      <label className="block">
        <span className="eyebrow mb-2 block">Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="username"
          className="field"
        />
      </label>
      <label className="block">
        <span className="eyebrow mb-2 block">Password</span>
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
