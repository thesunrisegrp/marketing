#!/bin/bash
# Makes a private review copy: the whole site as static files, locked with a
# password, for a host without a server such as GitHub Pages.
#
#   REVIEW_PASSWORD="four random words" \
#     scripts/review-copy/build.sh /marketing/p-<random>/ <new folder>
#
# The folder's name starts with "p-", so that ended.html (the host's 404.html)
# can lead a link to a deeper page through the gate. WORK sets where the copy
# is built. What needs a server is left out or replaced: country detection, AI
# search and the real retailer logins, which show their preview instead.
set -euo pipefail
ROOT=$1
TO=$(realpath -m "$2")
HERE=$(cd "$(dirname "$0")" && pwd)
SITE=$(cd "$HERE/../.." && pwd)
WORK=${WORK:-$(mktemp -d)}
: "${REVIEW_PASSWORD:?Set REVIEW_PASSWORD}"

mkdir -p "$WORK"
(cd "$SITE" && git ls-files -z --cached --others --exclude-standard |
  tar --null --ignore-failed-read -T - -cf - 2>/dev/null) | tar -xf - -C "$WORK"
cd "$WORK"
[ -d node_modules ] || bun install --frozen-lockfile

rm -rf src/app/api src/proxy.ts out .next
cat > next.config.ts <<END
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "${ROOT%/}",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
END
cat > src/app/robots.ts <<'END'
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
END
sed -i 's/^export default function sitemap/export const dynamic = "force-static";\n&/' src/app/sitemap.ts
cat > src/app/retailers/actions.ts <<'END'
import type { Saved } from "@/lib/retailers";

export type LoginState = { error?: string };

/** This copy has no server; the pages show their preview and never call it. */
const none = async (..._: unknown[]): Promise<never> => {
  throw new Error("There is no server here.");
};
export const login: (before: LoginState, form: FormData) => Promise<LoginState> =
  none;
export const logout: () => Promise<void> = none;
export const saveRetailer: (...input: unknown[]) => Promise<Saved> = none;
export const removeRetailer: (id: string) => Promise<Saved> = none;
END

NEXT_PUBLIC_BASE_PATH=${ROOT%/} NEXT_PUBLIC_DEMO=1 npx next build
bun "$HERE/lock.ts" "$WORK/out" "$TO" "$ROOT"
