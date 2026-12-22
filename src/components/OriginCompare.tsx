import Link from "next/link";
import type { OriginGuide } from "@/lib/origin-facts";
import { originLabel } from "@/lib/stones";
import { StonePicture } from "./ShapeIcon";

/** Lab-grown beside natural, for one kind of stone. */
export function OriginCompare({
  guide,
  links,
  bare = false,
}: {
  guide: OriginGuide;
  /** Shown under the table. */
  links?: [href: string, label: string][];
  /** Only the table, where the page already has a title and an introduction. */
  bare?: boolean;
}) {
  return (
    <div className="flex h-full flex-col">
      {!bare && (
        <div className="mb-8">
          <h3 className="font-display text-3xl lg:text-[2.2rem]">
            {guide.title}
          </h3>
          <p className="mt-3 max-w-xl leading-relaxed text-muted">
            {guide.intro}
          </p>
        </div>
      )}
      <table className="w-full table-fixed text-left text-[0.92rem]">
        <caption className="sr-only">
          Lab-grown and natural {guide.title.toLowerCase()} compared
        </caption>
        <thead>
          <tr className="border-b border-ink align-bottom">
            {(["lab", "natural"] as const).map((o) => (
              <th key={o} scope="col" className="pb-4 pr-4 font-normal">
                <StonePicture
                  name={guide.pictures[o]}
                  sizes="112px"
                  className="mb-4 h-24 w-24 drop-shadow-[0_14px_12px_rgba(48,38,28,0.2)] lg:h-28 lg:w-28"
                />
                <span className="font-display text-xl lg:text-2xl">
                  {originLabel[o]}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {guide.facts.map((f) => (
            <tr key={f.topic} className="align-top">
              {(["lab", "natural"] as const).map((o) => (
                <td key={o} className="py-4 pr-4 leading-relaxed">
                  <span className="mb-1 block text-[0.66rem] uppercase tracking-[0.18em] text-muted">
                    {f.topic}
                  </span>
                  {f[o]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {links && (
        <div className="mt-auto flex flex-wrap gap-x-8 gap-y-4 pt-9">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="link-cta">
              {label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
