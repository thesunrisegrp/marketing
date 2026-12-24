/**
 * Path to a file in /public. The review copy on GitHub Pages lives under a
 * sub-path, set with NEXT_PUBLIC_BASE_PATH at build time; Vercel needs none.
 */
export const asset = (path: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
