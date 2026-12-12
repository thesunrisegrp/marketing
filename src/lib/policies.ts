/**
 * Store policies. Written for this site and modelled on common practice among
 * leading online fine-jewellery retailers. DRAFT: have them reviewed by a
 * lawyer for each market (US, UK, AU, UAE, EU/Italy, India) before launch,
 * then set POLICY_STATUS to "final".
 */
export const POLICY_STATUS: "draft" | "final" = "draft";
export const POLICY_UPDATED = "10 December 2026";

type Block = string | string[];
export type Policy = {
  slug: string;
  title: string;
  summary: string;
  sections: { heading: string; body: Block[] }[];
};

export const policies: Policy[] = [
  {
    slug: "returns-and-refunds",
    title: "Returns & Refunds",
    summary:
      "30-day returns on unworn pieces, free return shipping on eligible orders, refunds to your original payment method.",
    sections: [
      {
        heading: "Our 30-day promise",
        body: [
          "If your piece is not quite right, you may return it within 30 days of delivery for a refund or an exchange. The 30 days begin on the date the parcel is delivered to you.",
          "Orders placed between 1 November and 15 December may be returned until 15 January of the following year.",
        ],
      },
      {
        heading: "What can be returned",
        body: [
          [
            "The piece must be unworn, unaltered and in the condition it was delivered in.",
            "Please include the original box, pouch, certificate (for example an IGI or GIA report), invoice and any gift that came with the order. Missing certificates may be charged at their replacement cost.",
            "Every return is inspected by our quality team before a refund is issued.",
          ],
        ],
      },
      {
        heading: "What cannot be returned",
        body: [
          [
            "Engraved, monogrammed or personalised pieces.",
            "Bespoke and custom-designed jewellery, and pieces changed at your request (for example a different stone or setting).",
            "Rings resized or altered after delivery, by us or by another jeweller.",
            "Pieces received as an exchange.",
            "Trade (B2B) orders, which follow the terms of the trade agreement.",
            "Gift cards.",
          ],
          "We do not accept ‘comparison’ orders, where several pieces are bought with the intention of returning most of them. We are happy to help you compare before you buy, by video call.",
        ],
      },
      {
        heading: "How to return",
        body: [
          [
            `Email info@thesunrisegrp.com or message us on WhatsApp with your order number within 30 days of delivery.`,
            "We send a return authorisation and a prepaid, insured shipping label for eligible returns from the USA, UK, Australia, UAE and Italy. For other countries we arrange the pickup and tell you any cost in advance.",
            "Pack the piece securely in its original packaging inside a plain outer box, and keep the shipping receipt until we confirm arrival.",
            "Parcels sent without a return authorisation, or without insurance, are sent at your own risk.",
          ],
        ],
      },
      {
        heading: "Refunds",
        body: [
          "Once your return arrives and passes inspection, we issue the refund within 5 business days to your original payment method. Your bank may take a further 5 to 10 business days to show it.",
          "Refunds are made in the currency you paid in. We cannot refund differences caused by exchange-rate movements or by fees charged by your bank.",
          "Original shipping charges, if any, are refundable only if the piece arrived faulty or was not what you ordered. Import duties and taxes may be reclaimable from your local customs authority; we provide the paperwork you need.",
        ],
      },
      {
        heading: "Exchanges",
        body: [
          "You may exchange an eligible piece for a different design, metal or size within the same 30 days. If the new piece costs more, we invoice the difference; if it costs less, we refund it. An exchanged piece cannot be returned again, but remains covered by our warranty.",
        ],
      },
      {
        heading: "Damaged or incorrect items",
        body: [
          "If your parcel looks tampered with, please refuse it or photograph it before opening. If your piece arrives damaged or is not what you ordered, contact us within 48 hours of delivery and we will put it right at no cost to you.",
        ],
      },
      {
        heading: "Your legal rights",
        body: [
          "This policy is in addition to your statutory rights as a consumer in your country, which it does not limit. Where local law gives you a longer cancellation period or other rights (for example the 14-day cancellation right for distance purchases in the UK and EU), those rights apply.",
        ],
      },
    ],
  },
  {
    slug: "shipping",
    title: "Shipping, Duties & Delivery",
    summary:
      "Fully insured, signature-required delivery to the USA, UK, Australia, UAE and Italy, with duties confirmed before you pay.",
    sections: [
      {
        heading: "Where we ship",
        body: [
          "We ship to the United States, United Kingdom, Australia, United Arab Emirates, Italy and within India. We can usually ship to other countries on request; please contact us first.",
        ],
      },
      {
        heading: "Delivery times",
        body: [
          [
            "Ready-to-ship pieces are dispatched within 2 business days of payment.",
            "Made-to-order pieces are handcrafted in about 12 to 21 business days, then dispatched. The product page shows an estimated dispatch date.",
            "Bespoke pieces follow the timeline agreed with you.",
            "International transit with our insured couriers usually takes 3 to 7 business days after dispatch.",
          ],
        ],
      },
      {
        heading: "Cost and insurance",
        body: [
          "Shipping is complimentary on orders over US$500 (or the equivalent). Below that, the shipping cost is shown before you pay. Every parcel is fully insured until it is signed for, and is packed discreetly with no mention of jewellery on the outside.",
        ],
      },
      {
        heading: "Duties and taxes",
        body: [
          "Import duties, VAT, GST or other taxes depend on the destination country. Before you pay, we confirm whether they are included in your price or payable on delivery, and the approximate amount. For the UK, EU and Australia we aim to ship with duties paid wherever possible.",
        ],
      },
      {
        heading: "Signature and address",
        body: [
          "An adult signature is required on delivery. Please make sure the address is complete and that someone can sign. We cannot redirect a parcel once it has left our workshop, and cannot ship to PO boxes or freight forwarders.",
        ],
      },
    ],
  },
  {
    slug: "warranty-and-care",
    title: "Warranty, Resizing & Care",
    summary:
      "Lifetime manufacturing warranty, one free resize within 30 days, complimentary cleaning and inspections for life.",
    sections: [
      {
        heading: "Lifetime manufacturing warranty",
        body: [
          "Every piece we make is covered for life against defects in materials and workmanship. If a defect is confirmed, we repair or replace the piece free of charge and pay the insured shipping both ways.",
          "To make a claim, email us your order number, photos or a short video of the issue, and when you noticed it.",
        ],
      },
      {
        heading: "What the warranty does not cover",
        body: [
          [
            "Normal wear and tear, such as scratches, thinning of prongs or bands over time, and fading of rhodium plating on white gold.",
            "Damage from accidents, impact, misuse, chemicals, chlorine, or improper cleaning and storage.",
            "Loss or theft, including the loss of stones caused by impact or damage.",
            "Pieces repaired, resized or altered by another jeweller.",
          ],
          "For these, we gladly provide a repair quote before doing any work.",
        ],
      },
      {
        heading: "Resizing",
        body: [
          "Most rings include one complimentary resize within 30 days of delivery, within the ring’s recommended size range. Further resizing is available at a fair cost.",
          "Eternity bands and some designs with stones all around cannot be resized; we can remake them in a new size within 30 days, once. Rings set with stones on the shank can usually be resized by up to one or two sizes.",
        ],
      },
      {
        heading: "Complimentary lifetime care",
        body: [
          [
            "Professional cleaning and polishing.",
            "Inspection and tightening of prongs and settings.",
            "Rhodium re-plating of white gold at a reduced cost.",
          ],
          "We recommend an inspection once a year for pieces worn every day.",
        ],
      },
      {
        heading: "Caring for your jewellery",
        body: [
          [
            "Clean with warm water, a little mild soap and a soft brush, then dry with a lint-free cloth.",
            "Take jewellery off before swimming, the gym, gardening or cleaning, and put it on after perfume and lotions.",
            "Store pieces separately in their pouch so harder stones do not scratch softer metals.",
            "Sterling silver naturally tarnishes over time; a silver cloth restores its shine.",
          ],
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    summary:
      "What we collect, why, and your rights. We never sell your personal data.",
    sections: [
      {
        heading: "Who we are",
        body: [
          "This website is operated by Aurevane, a business of The Sunrise Group (“we”, “us”). For any privacy question, contact info@thesunrisegrp.com.",
        ],
      },
      {
        heading: "What we collect",
        body: [
          [
            "Details you give us when you enquire or order: your name, email, phone number, delivery address and order preferences such as ring size.",
            "Your bag, wishlist and currency choice, stored only in your own browser (local storage) so they are there when you come back. They are not sent to us unless you send an order request.",
            "Basic technical data from our hosting provider, such as IP address and browser type, used to keep the site secure and working.",
            "Search text you type into our AI stylist, which is sent to our AI provider to interpret your request. Please do not include personal details in searches.",
          ],
        ],
      },
      {
        heading: "How we use it",
        body: [
          [
            "To answer your enquiries and process, ship and support your orders.",
            "To meet legal, tax and export obligations.",
            "To send marketing only if you ask us to; you can unsubscribe at any time.",
          ],
        ],
      },
      {
        heading: "Sharing",
        body: [
          "We share data only with the providers we need to serve you: payment processors, insured couriers, our website host and our AI search provider, under appropriate data-protection terms. We never sell your personal data.",
        ],
      },
      {
        heading: "Your rights",
        body: [
          "Depending on where you live (including under the UK GDPR, EU GDPR, Australian Privacy Act, UAE PDPL, India’s DPDP Act and US state laws), you may have the right to access, correct, delete or export your data, and to object to certain uses. Email us and we will respond within 30 days.",
        ],
      },
      {
        heading: "Retention and security",
        body: [
          "We keep order records for as long as tax and accounting law requires, and enquiries for up to two years. The site is served over HTTPS with security headers, and access to customer data is restricted to the staff who need it.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Sale",
    summary:
      "The terms that apply when you buy from Aurevane: orders, prices and taxes, delivery, returns, warranty and how to reach us.",
    sections: [
      {
        heading: "Orders and prices",
        body: [
          "Prices on this website are shown as an indication in your chosen currency and may change with metal and stone markets. Your order is confirmed only when we send a written order confirmation with the final price, taxes and delivery date and you complete payment.",
          "We may decline or cancel an order, for example if a price was shown in error or a stone is no longer available; in that case we refund any payment in full.",
        ],
      },
      {
        heading: "Product descriptions",
        body: [
          "Product photographs on this site show comparable pieces; we send photos or a video of your actual piece before dispatch. Natural and lab-grown stones are always disclosed as such. Carat weights are approximate within industry tolerances, and natural stones vary slightly in colour and character.",
        ],
      },
      {
        heading: "Payment",
        body: [
          "We accept payment by secure card link and bank transfer. Made-to-order and bespoke pieces may require a deposit before production starts.",
        ],
      },
      {
        heading: "Returns, warranty and liability",
        body: [
          "Our Returns & Refunds and Warranty policies form part of these terms. Nothing in these terms limits your statutory rights as a consumer.",
        ],
      },
      {
        heading: "Trade customers",
        body: [
          "Sales to businesses are governed by our trade agreement and proforma invoice, which take precedence over these consumer terms.",
        ],
      },
      {
        heading: "Governing law",
        body: [
          "These terms are governed by the laws of India, without prejudice to the mandatory consumer protections of the country where you live.",
        ],
      },
    ],
  },
];

export const policyBySlug = new Map(policies.map((p) => [p.slug, p]));
