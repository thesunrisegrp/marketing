import {
  colourGem,
  colourText,
  type Origin,
  type Product,
  type ShapeId,
  type StoneColour,
  shapeLabel,
} from "@/lib/catalog";
import { certificationFor } from "@/lib/certification";

/**
 * An illustration of what the piece's certificate records. It is clearly
 * labelled as an illustration: the real document, with its own report number,
 * is sent with the piece and shared before dispatch.
 */
export function CertificateCard({
  product: p,
  shape = p.shape,
  colour,
  origin,
  carat,
}: {
  product: Product;
  /** The choices made on the product page. */
  shape?: ShapeId;
  colour?: StoneColour;
  origin: Origin;
  carat?: number;
}) {
  const gem = colour ? colourGem(colour) : null;
  const name = colour ? colourText(p, colour) : "Diamond";
  const diamond = !gem || gem.kind === "diamond";
  const cert = certificationFor(
    `${origin}-${diamond ? "diamond" : "gemstone"}`,
  );
  const from = origin === "lab" ? "Laboratory-grown" : "Natural";
  const shapeText = p.shapeKnown
    ? shapeLabel(shape)
    : "Recorded for each stone";
  const weight = carat
    ? `${carat.toFixed(2)} ct (total)`
    : "Recorded for your piece";
  const rows: [string, string][] = diamond
    ? [
        ["Origin", from],
        ["Shape and cut", shapeText],
        ["Carat weight", weight],
        [
          "Colour grade",
          gem
            ? "Fancy colour, graded"
            : origin === "lab"
              ? "D–G"
              : "G–H or better",
        ],
        ["Clarity grade", origin === "lab" ? "VVS–VS" : "VS2 or better"],
        ["Cut, polish, symmetry", "Excellent or Very Good"],
        ["Report number", "Issued with your piece"],
      ]
    : [
        ["Identification", `${from} ${name.toLowerCase()}`],
        ["Shape", shapeText],
        ["Carat weight", weight],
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
