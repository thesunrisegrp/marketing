import type { ShapeId } from "@/lib/catalog";

const paths: Record<ShapeId, string> = {
  round: "M20 4a16 16 0 1 0 0.01 0Z M20 11a9 9 0 1 0 0.01 0Z",
  oval: "M20 3c7 0 11 7.6 11 17s-4 17-11 17S9 29.4 9 20 13 3 20 3Z M20 10c3.6 0 5.6 4.5 5.6 10S23.6 30 20 30s-5.6-4.5-5.6-10S16.4 10 20 10Z",
  cushion:
    "M11 5h18q6 0 6 6v18q0 6-6 6H11q-6 0-6-6V11q0-6 6-6Z M14 12h12v16H14Z",
  emerald: "M14 3h12l5 5v24l-5 5H14l-5-5V8Z M16 10h8v20h-8Z",
  princess: "M6 6h28v28H6Z M6 6l28 28M34 6L6 34 M13 13h14v14H13Z",
  pear: "M20 3c5 7 11 14 11 22a11 11 0 0 1-22 0c0-8 6-15 11-22Z M20 14c3 4 5 8 5 11a5 5 0 0 1-10 0c0-3 2-7 5-11Z",
  marquise:
    "M20 2c8 6 10 12 10 18s-2 12-10 18c-8-6-10-12-10-18S12 8 20 2Z M20 11c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9Z",
  radiant: "M12 4h16l5 5v22l-5 5H12l-5-5V9Z M7 9l26 22M33 9L7 31",
  asscher: "M13 5h14l8 8v14l-8 8H13l-8-8V13Z M16 12h8l4 4v8l-4 4h-8l-4-4v-8Z",
  heart:
    "M20 35C8 26 4 19 4 13a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 6-4 13-16 22Z M20 26c-5-4-8-8-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 3-3 7-8 11Z",
};

export function ShapeIcon({
  shape,
  className,
}: {
  shape: ShapeId;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    >
      <path d={paths[shape]} />
    </svg>
  );
}
