import type { Product } from "@/lib/catalog";
import { certificationFor } from "@/lib/certification";

/**
 * An illustration of what the piece's certificate or report records. It is
 * clearly labelled as an illustration: the real document, with its own
 * report number, is sent with the piece and shared before dispatch.
 */
export function CertificateCard({
  product: p,
  carat = p.carat,
}: {
  product: Product;
  /** The carat weight chosen on the product page. */
  carat?: number;
}) {
  const cert = certificationFor(p.stoneType, carat);
  const diamond = p.stoneType.endsWith("diamond");
  const origin = p.stoneType.startsWith("lab") ? "Laboratory-grown" : "Natural";
  const rows: [string, string][] = diamond
    ? [
        ["Origin", origin],
        ["Shape and cut", `${shapeName(p.shape)} brilliant`],
        ["Carat weight", `${carat.toFixed(2)} ct (total)`],
        [
          "Colour grade",
          p.colours
            ? "Fancy colour, graded"
            : p.stoneType === "lab-diamond"
              ? "D–G"
              : "G–H or better",
        ],
        [
          "Clarity grade",
          p.stoneType === "lab-diamond" ? "VVS–VS" : "VS2 or better",
        ],
        ["Cut, polish, symmetry", "Excellent or Very Good"],
        ["Report number", "Issued with your piece"],
      ]
    : [
        ["Identification", `${origin} ${gemName(p.gem)}`],
        ["Shape", shapeName(p.shape)],
        ["Carat weight", `${carat.toFixed(2)} ct (total)`],
        ["Treatments", "Disclosed in full"],
        ["Report number", "Issued with your piece"],
      ];
  return (
    <div>
      <div className="relative border border-line bg-[#fbfaf7] p-6">
        <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
          <p className="font-display text-lg">Certificate</p>
          <span className="text-[0.6rem] uppercase tracking-[0.2em] text-muted">
            Illustration
          </span>
        </div>
        <dl className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-2 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-muted">{k}</dt>
              <dd className="text-right">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted">{cert.text}</p>
    </div>
  );
}

function shapeName(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function gemName(g: string) {
  return g.replace("-", " ");
}
