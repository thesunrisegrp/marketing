import Link from "next/link";

/** The bar under the header of the retailer section, once signed in. */
export function PortalBar({
  name,
  children,
  signOut,
}: {
  name: string;
  children: React.ReactNode;
  signOut: () => void | Promise<void>;
}) {
  return (
    <div className="border-b border-line bg-champagne">
      <div className="mx-auto flex min-h-14 max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 text-sm lg:px-10">
        <nav className="flex gap-6">{children}</nav>
        <div className="flex items-center gap-5">
          <span className="text-muted">{name}</span>
          <form action={signOut}>
            <button
              type="submit"
              className="underline underline-offset-4 hover:text-maroon"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

/** Shown when a login has nothing to see, or is not one we know. */
export function NothingHere({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-xl px-6 py-28 text-center">
      <p className="font-display text-3xl leading-snug">{children}</p>
      <Link href="/retailers" className="btn btn-outline mt-8">
        To the sign-in page
      </Link>
    </div>
  );
}
