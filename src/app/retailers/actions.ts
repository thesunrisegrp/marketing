"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { categories, collectionList, productBySlug } from "@/lib/catalog";
import {
  allRetailers,
  dropRetailer,
  putRetailer,
  retailerById,
  tooMany,
} from "@/lib/retailer-store";
import {
  issue,
  type Retailer,
  type Saved,
  withoutPassword,
} from "@/lib/retailers";
import {
  createSession,
  portalReady,
  readSession,
  SESSION_MAX_AGE,
  TRADE_COOKIE,
  verifyLogin,
} from "@/lib/trade-auth";

export type LoginState = { error?: string };

export async function login(
  _before: LoginState,
  form: FormData,
): Promise<LoginState> {
  if (!portalReady())
    return {
      error: "The retailer section is not open yet. Please contact us.",
    };

  const id = String(form.get("id") ?? "")
    .trim()
    .slice(0, 60);
  const password = String(form.get("password") ?? "").slice(0, 200);
  const from =
    (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  const tries = await Promise.all([
    tooMany(`${id.toLowerCase()}:${from}`, 8),
    tooMany(id.toLowerCase(), 60),
    tooMany(`from:${from}`, 40),
  ]);
  if (tries.includes(true))
    return { error: "Too many tries. Please wait 15 minutes and try again." };

  const who = await verifyLogin(id, password);
  if (!who) return { error: "That login ID and password do not match." };
  const token = await createSession(who);
  if (!token) return { error: "We could not sign you in. Please contact us." };
  (await cookies()).set(TRADE_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  redirect(who.role === "owner" ? "/retailers/manage" : "/retailers/portal");
}

export async function logout() {
  (await cookies()).delete(TRADE_COOKIE);
  redirect("/retailers");
}

/** Every change to the logins starts here: it is the owner's alone. */
async function ownerOnly() {
  const session = await readSession((await cookies()).get(TRADE_COOKIE)?.value);
  if (session?.role !== "owner") redirect("/retailers");
}

const list = async () => (await allRetailers()).map(withoutPassword);

/** Takes only what we know from what the browser sent, or nothing. */
function checked(r: Retailer): Retailer | string {
  const company = String(r.company ?? "").trim();
  if (!company || company.length > 80)
    return "Please give the retailer a name of up to 80 characters.";
  const share = r.share === null ? null : Number(r.share);
  if (share !== null && !(share >= 0.1 && share <= 1))
    return "The price level goes from 10% to 100% of the retail price.";
  const until = String(r.until ?? "");
  if (until && !/^\d{4}-\d{2}-\d{2}$/.test(until))
    return "Please check the last day.";
  const known = (xs: unknown, all: Iterable<string>) => {
    const set = new Set(all);
    return Array.isArray(xs) ? [...new Set(xs)].filter((x) => set.has(x)) : [];
  };
  return {
    id: String(r.id ?? ""),
    company,
    sees:
      r.sees?.by === "designs"
        ? {
            by: "designs",
            designs: known(r.sees.designs, productBySlug.keys()),
          }
        : {
            by: "groups",
            categories: known(
              r.sees?.categories,
              categories.map((c) => c.id),
            ),
            collections:
              r.sees?.collections &&
              known(
                r.sees.collections,
                collectionList.map((c) => c.slug),
              ),
            plus: known(r.sees?.plus, productBySlug.keys()),
            minus: known(r.sees?.minus, productBySlug.keys()),
          },
    share,
    until,
    open: r.open === true,
    since: "",
  };
}

export async function saveRetailer(
  input: Retailer,
  fresh: boolean,
): Promise<Saved> {
  await ownerOnly();
  const r = checked(input);
  if (typeof r === "string") return { retailers: await list(), error: r };
  const old = r.id ? await retailerById(r.id) : undefined;
  if (r.id && !old)
    return { retailers: await list(), error: "This login no longer exists." };
  const { account, password } = await issue(r, old, fresh);
  await putRetailer(account);
  return { retailers: await list(), id: account.id, password };
}

export async function removeRetailer(id: string): Promise<Saved> {
  await ownerOnly();
  await dropRetailer(String(id));
  return { retailers: await list() };
}
