"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  createSession,
  SESSION_MAX_AGE,
  TRADE_COOKIE,
  verifyLogin,
} from "@/lib/trade-auth";

export type LoginState = { error?: string };

export async function login(
  _prev: LoginState,
  form: FormData,
): Promise<LoginState> {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");
  const next = String(form.get("next") ?? "/retailers/portal");
  const company = await verifyLogin(email, password);
  if (!company) {
    return { error: "That email and password do not match a trade account." };
  }
  const token = await createSession(email.trim().toLowerCase(), company);
  if (!token) {
    return {
      error: "The retailer portal is not configured yet. Please contact us.",
    };
  }
  (await cookies()).set(TRADE_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  redirect(next.startsWith("/retailers/portal") ? next : "/retailers/portal");
}

export async function logout() {
  (await cookies()).delete(TRADE_COOKIE);
  redirect("/retailers");
}
