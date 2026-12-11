import type { StoneTypeId } from "./catalog";

/**
 * How every Aurevane piece is certified (confirmed by the directors,
 * December 2026):
 * - Diamonds, natural and lab-grown, of 1 ct and above: an IGI or GIA
 *   grading certificate.
 * - Diamonds below 1 ct: a report from a GIA-trained gemologist.
 * - Coloured gemstones: a report from a qualified gemologist, with an IGI
 *   certificate available on request for US$175.
 */
export const IGI_GEM_FEE_USD = 175;

export type Certification = {
  /** Short label for product details. */
  label: string;
  /** One sentence for the product page. */
  text: string;
  /** The grading laboratories or experts named. */
  issuer: string;
};

export function certificationFor(
  stoneType: StoneTypeId,
  carat: number,
): Certification {
  const diamond = stoneType.endsWith("diamond");
  if (diamond && carat >= 1) {
    return {
      label: "IGI or GIA certificate",
      text: "Certified by IGI or GIA, the world's leading diamond laboratories. The certificate travels with your piece.",
      issuer: "IGI or GIA",
    };
  }
  if (diamond) {
    return {
      label: "GIA-gemologist report",
      text: "Graded by a GIA-trained gemologist, with a written report that travels with your piece.",
      issuer: "a GIA-trained gemologist",
    };
  }
  return {
    label: "Gemologist report",
    text: `Identified and graded by a qualified gemologist, with a written report. An IGI certificate is available on request for US$${IGI_GEM_FEE_USD}.`,
    issuer: "a qualified gemologist",
  };
}

export const certificationSummary =
  "Every Aurevane piece is certified. Diamonds of 1 carat and above, natural or lab-grown, come with an IGI or GIA certificate; smaller diamonds with a report from a GIA-trained gemologist. Coloured gemstones come with a gemologist's report, and an IGI certificate can be added for US$175.";
