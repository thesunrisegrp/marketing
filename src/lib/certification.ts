import type { StoneTypeId } from "./catalog";

/**
 * Certification (confirmed by the directors, 22 December 2026): every order
 * comes with a complimentary certificate, for diamonds and gemstones alike.
 * The site does not name the laboratory.
 */
export type Certification = {
  /** Short label for product details. */
  label: string;
  /** One sentence for the product page. */
  text: string;
};

export const COMPLIMENTARY_CERTIFICATE = "Complimentary certificate";

export function certificationFor(
  stoneType: StoneTypeId,
  _carat: number,
): Certification {
  const stones = stoneType.endsWith("diamond") ? "diamonds" : "gemstones";
  return {
    label: COMPLIMENTARY_CERTIFICATE,
    text: `Your ${stones} are graded by an independent laboratory, and the certificate comes with your order at no extra cost.`,
  };
}

export const certificationSummary =
  "Every Aurevane order comes with a complimentary certificate. Diamonds and gemstones are graded by an independent laboratory, and the certificate travels with your piece at no extra cost.";
