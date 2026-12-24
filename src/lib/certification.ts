/**
 * Certificates, as the directors set them on 23 December 2026. Every order
 * has one, with our compliments. Product pages say only that; the laboratories
 * are named here, for the homepage and the certificate guide.
 *
 * The gemologist's report is our own, written in our house. It must never
 * read as a report issued by GIA.
 */
export const certificateNote =
  "We provide GIA and IGI certificates, and a complimentary report by a GIA-credentialed gemologist, for diamonds and gemstones alike.";

export const certificates: {
  stones: string;
  detail: string;
  name: string;
  text: string;
}[] = [
  {
    stones: "Diamonds of 1 carat and above",
    detail: "Natural and lab-grown",
    name: "A GIA or IGI certificate",
    text: "Your diamond is examined and graded by one of the two laboratories the whole trade looks to. The certificate comes with our compliments.",
  },
  {
    stones: "Diamonds below 1 carat",
    detail: "Natural and lab-grown",
    name: "The Aurevane Gemologist’s Report",
    text: "Examined under magnification, measured and signed in our own house by a gemologist who holds GIA credentials. With our compliments.",
  },
  {
    stones: "Gemstones of every size",
    detail: "Natural and lab-created",
    name: "The Aurevane Gemologist’s Report",
    text: "Your stone is identified by name, measured and weighed, its origin stated and any treatment written out in full. With our compliments.",
  },
];

/** What the report is, and what it is not. */
export const reportNote =
  "The Aurevane Gemologist’s Report is our own in-house report, written by a GIA-credentialed gemologist. It is not issued by GIA.";

/** On request, at the laboratory's cost. */
export const gemstoneOnRequest =
  "For a gemstone of 1 carat and above, we can also arrange a certificate from an outside laboratory. It is an optional service with a fee, so ask us and we will tell you the cost before you decide.";

export const certificationSummary =
  "Every Aurevane order comes with a complimentary certificate. Diamonds of 1 carat and above, natural or lab-grown, come with a GIA or IGI certificate. Smaller diamonds and all gemstones come with the Aurevane Gemologist’s Report, our own in-house report by a GIA-credentialed gemologist (not issued by GIA). For a gemstone of 1 carat and above, a certificate from an outside laboratory can be arranged for a fee.";
