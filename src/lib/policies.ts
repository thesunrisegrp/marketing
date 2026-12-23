import { DELIVERY_DAYS } from "./catalog";
import { company, seller, site } from "./site";

/**
 * Store policies, written first for clients in the United States. They follow
 * the way we sell: paid online in full, then made to order, in about 15 days.
 * What they build on:
 * - late orders and refunds: the FTC's Mail, Internet, or Telephone Order
 *   Merchandise Rule, 16 CFR 435
 * - the warranty: the Magnuson-Moss rules, 16 CFR 701 to 703 and 239
 * - what we say about stones, metal and handwork: the FTC's Jewelry Guides,
 *   16 CFR 23
 * DRAFT: have a lawyer review them before the first sale, then set
 * POLICY_STATUS to "final".
 */
export const POLICY_STATUS: "draft" | "final" = "draft";
export const POLICY_UPDATED = "December 24, 2026";

type Block = string | string[] | { steps: string[] };
export type Policy = {
  slug: string;
  title: string;
  summary: string;
  sections: {
    heading: string;
    body: Block[];
    /** A page that says more: its address and name. */
    more?: [href: string, label: string];
  }[];
};

const { email, phone } = site;

export const policies: Policy[] = [
  {
    slug: "orders-and-payment",
    title: "Orders & Payment",
    summary:
      "You pay online in full, then we make your piece. You can cancel free of charge for 24 hours.",
    sections: [
      {
        heading: "How an order works",
        body: [
          {
            steps: [
              "Choose your stone, metal and size, and send us your order from the bag or on WhatsApp.",
              "Within one business day we confirm the price and the delivery date in writing and send you a secure payment link.",
              "You pay in full online. Your order is placed when the payment goes through.",
              "We make your piece and send you pictures of it before it leaves us.",
              `An insured courier brings it to your door, about ${DELIVERY_DAYS} days after you paid.`,
            ],
          },
        ],
      },
      {
        heading: "Why you pay first",
        body: [
          "We keep no finished stock. Your payment buys the stone and the metal for your piece, and the work begins once the 24 hours in which you can cancel have passed.",
          "For a bespoke design we first agree the drawing, the stone and the price with you. You pay when you approve them.",
        ],
      },
      {
        heading: "Ways to pay",
        body: [
          "You pay by credit or debit card on the secure page of our payment provider, which also lists any other method open to you. We are based in India, so some card issuers add a foreign transaction fee. Yours can tell you.",
          "We never see your full card number, and we never ask for it by email, telephone or chat. If someone does so in our name, please do not answer, and tell us.",
        ],
      },
      {
        heading: "Prices, taxes and duties",
        body: [
          "Prices are in US dollars. The price of a piece includes its stones, metal and setting, its certificate, its presentation box and any engraving.",
          "For delivery in the United States it also includes import duties and customs fees. Sales tax is added only where the law asks us to collect it, and you see it before you pay.",
          "The prices of gold and stones move, so a written quote holds until the date on it.",
        ],
      },
      {
        heading: "Canceling or changing an order",
        body: [
          "You can cancel free of charge within 24 hours of paying and get all your money back. You can also change the metal, the size or the engraving in that time.",
          "After that the work has begun and we can no longer cancel. A piece from our collection can still come back within 30 days of delivery. Bespoke and engraved pieces cannot.",
        ],
        more: ["/policies/returns-and-refunds", "Returns & Refunds"],
      },
      {
        heading: "If we are running late",
        body: [
          `We aim for about ${DELIVERY_DAYS} days and give you a date when we confirm your order. If we see that we will miss it, we write to you before that date with a new one. You choose: wait, or cancel for a full refund.`,
          [
            "If the new date is up to 30 days later and we do not hear from you, we carry on with your order. You can still cancel at any time until it ships.",
            "If the delay is longer, if we cannot name a date, or if we are late a second time, we cancel the order and refund you, unless you tell us that you want to wait.",
            "When you cancel for a delay, we send the full refund within 7 working days.",
          ],
        ],
      },
      {
        heading: "When we may decline an order",
        body: [
          "We may decline an order, or cancel it and refund you in full, if a price was clearly wrong, if a stone is no longer available, or if we cannot confirm the payment or the delivery address. We may check a larger order with a short call or email, to protect you from card fraud.",
        ],
      },
    ],
  },
  {
    slug: "shipping",
    title: "Shipping & Delivery",
    summary: `At your door about ${DELIVERY_DAYS} days after you pay, insured and signed for, with US import duties included.`,
    sections: [
      {
        heading: "How long it takes",
        body: [
          `About ${DELIVERY_DAYS} days from the day you pay to the day your piece reaches you. That covers the making, the inspection and the journey. Each product page shows the day to expect if you order today, and your order confirmation names the date.`,
          `For a bespoke piece the ${DELIVERY_DAYS} days begin when you have approved the final design and the stone, and paid.`,
          "This is our target. If we are going to miss it, you hear from us before the date, and you can wait or cancel for a full refund.",
        ],
        more: ["/policies/orders-and-payment", "Orders & Payment"],
      },
      {
        heading: "Where your piece comes from",
        body: [
          "Every piece is made to order in our own workshop in India and sent from there straight to your door by insured express courier. The courier clears it through customs on the way, so there is nothing for you to arrange.",
        ],
      },
      {
        heading: "What shipping costs",
        body: [
          "Shipping is complimentary on orders above US$500. Below that, we show you the cost before you pay.",
        ],
      },
      {
        heading: "Duties and taxes",
        body: [
          "Delivery in the United States: the price you pay includes import duties and customs fees. There is nothing to pay at the door. If the courier ever asks you for money, please do not pay. Tell us, and we settle it.",
          "Delivery elsewhere: duties and local taxes depend on the country. Before you pay, we tell you whether they are in your price or due on delivery, and about how much they are.",
        ],
      },
      {
        heading: "Insurance and signature",
        body: [
          [
            "Your piece is insured for its full value until you sign for it.",
            "An adult has to sign for it.",
            "The outer carton is plain and says nothing about jewelry.",
            "We cannot ship to PO boxes or freight forwarders.",
            "If you will be away, tell us before it ships and we hold it for you. We cannot redirect a package that is on its way.",
          ],
        ],
      },
      {
        heading: "If a package is lost, stolen or damaged",
        body: [
          "Until you have signed for it, the loss is ours. We make your piece again or refund you in full, whichever you prefer.",
          "If the carton looks opened or crushed, refuse it, or photograph it before you open it, and tell us the same day.",
        ],
      },
      {
        heading: "Where we ship",
        body: [
          "To all 50 states and Washington, D.C. We also ship to Canada, the United Kingdom, Australia, the United Arab Emirates and Europe. For any other country please ask us first, because a few do not admit insured jewelry.",
        ],
      },
    ],
  },
  {
    slug: "returns-and-refunds",
    title: "Returns & Refunds",
    summary:
      "30 days to decide, a prepaid insured label within the United States, and your full price back.",
    sections: [
      {
        heading: "Thirty days to decide",
        body: [
          "If a piece is not right for you, send it back within 30 days of the day it was delivered, for a full refund or an exchange. You do not need to give a reason.",
          "Orders placed from November 1 through December 15 can come back until January 15, or for 30 days after delivery if that is later.",
        ],
      },
      {
        heading: "What can come back",
        body: [
          "We make every piece after it is ordered, and you may still return it, in any stone, metal and size offered on its page. We ask that:",
          [
            "it is unworn and in the condition you received it;",
            "it has not been resized, engraved or altered since it left us;",
            "it comes with its box, its certificate and any gift from the same order. If a GIA or IGI certificate is missing, we deduct what the laboratory charges for a new one.",
          ],
        ],
      },
      {
        heading: "What is final sale",
        body: [
          "These pieces are made for one person alone, so we cannot take them back. We tell you before you pay.",
          [
            "Engraved or personalized pieces.",
            "Bespoke designs, and designs from our collection changed beyond the options on their page.",
            "Pieces we have resized or altered for you after delivery.",
            "Pieces you received in exchange.",
          ],
          "If a final sale piece arrives damaged, faulty or different from your order, we repair it, make it again or refund you.",
        ],
      },
      {
        heading: "How to send it back",
        body: [
          {
            steps: [
              `Email ${email} or message us on WhatsApp within the 30 days, with your order number.`,
              "Within one business day we send you a return number and a prepaid, insured label that carries the return address. Within the United States it costs you nothing.",
              "Put the piece in its box, put the box in a plain outer carton and hand it over at the carrier’s counter. Keep the receipt.",
            ],
          },
          ...(company.returnsAddress
            ? [
                `Returns go to ${company.returnsAddress}. Please wait for your label before you send anything.`,
              ]
            : []),
          "With our label the package is insured on its way back. Without it, the package travels at your own risk. If you live outside the United States, we arrange the collection and tell you the cost first.",
        ],
      },
      {
        heading: "Your refund",
        body: [
          "We inspect the piece when it arrives and refund you within 7 business days of that day, to the payment method you used. Your bank may need a few more days to show it.",
          "You get back the full price of the piece and any sales tax on it. We charge no restocking fee. If you paid for shipping, we refund that too when the piece arrived late, damaged or different from your order.",
          "Refunds are made in US dollars, in the amount you paid. We cannot make up for a change in the exchange rate or a fee from your bank.",
        ],
      },
      {
        heading: "Exchanges",
        body: [
          "Within the same 30 days you can exchange your piece for another design, metal or size. If the new piece costs more, you pay the difference. If it costs less, we refund it. We begin the new piece when the first one is back with us.",
        ],
      },
      {
        heading: "If it arrives damaged or wrong",
        body: [
          "Send us a photo within 5 days of delivery. We repair the piece, make it again or refund you, and we pay the shipping both ways.",
          "A fault that shows later is covered by our limited lifetime warranty.",
        ],
        more: ["/policies/warranty-and-care", "Limited Lifetime Warranty"],
      },
      {
        heading: "Ordering to compare",
        body: [
          "Each piece is made for you, so please do not order several with a plan to keep one. We are glad to show them to you side by side on a video call first. If someone returns most of what they order, we may decline the next order.",
        ],
      },
      {
        heading: "Your rights under the law",
        body: [
          "This policy adds to the rights you have under the law of the state where you live, and takes none away. Outside the United States, if the law of your country gives you more, such as 14 days to cancel an online purchase in the United Kingdom and the European Union, that applies too.",
        ],
      },
    ],
  },
  {
    slug: "warranty-and-care",
    title: "Limited Lifetime Warranty & Care",
    summary:
      "A limited lifetime warranty against manufacturing defects, one free resize in the first 30 days, and how to look after your piece.",
    sections: [
      {
        heading: "Limited lifetime warranty",
        body: [
          [
            `Who gives it: ${seller}.`,
            "Who it covers: the person who bought the piece from us, or the first person they gave it to as a gift. It cannot be passed on after that.",
            "How long it lasts: from the day of delivery, for as long as that person owns the piece.",
            "What it covers: defects in materials and workmanship that show in normal wear. Examples are a prong, clasp, hinge or solder joint that fails, or a stone that comes loose because it was not set well.",
          ],
        ],
      },
      {
        heading: "What we do",
        body: [
          "We repair the piece free of charge. If it cannot be repaired, we make it again. If we can do neither, we refund the price you paid. We pay the insured shipping both ways within the United States.",
        ],
      },
      {
        heading: "What it does not cover",
        body: [
          [
            "Normal wear, such as scratches, prongs and bands that thin over the years, rhodium that wears off white gold, and tarnish on silver.",
            "Damage from a knock, an accident, misuse, chemicals, chlorine or unsuitable cleaning, and stones that chip, break or fall out because of it.",
            "Loss or theft.",
            "Damage caused by work that we did not do or arrange. You are free to have your piece serviced elsewhere, and doing so does not end the warranty.",
          ],
          "For anything the warranty does not cover, we give you a price before we do any work.",
        ],
      },
      {
        heading: "How to make a claim",
        body: [
          {
            steps: [
              `Email ${email} with your order number, photos or a short video of the fault, and the day you noticed it. You can also call or message us at ${phone}.`,
              "Within one business day we send you a prepaid, insured label.",
              "We inspect the piece within 7 business days of its arrival and tell you what we found and when you will have it back.",
            ],
          },
          ...(company.name && company.registeredOffice
            ? [`You can also write to ${seller}.`]
            : []),
        ],
      },
      {
        heading: "Your rights under this warranty",
        body: [
          "We are not responsible for incidental or consequential damages. Some States do not allow the exclusion or limitation of incidental or consequential damages, so the above limitation or exclusion may not apply to you.",
          "This warranty gives you specific legal rights, and you may also have other rights which vary from State to State.",
        ],
      },
      {
        heading: "Resizing",
        body: [
          "Every ring comes with one free resize in the first 30 days after delivery. Tell us the size you need and we take care of it at no cost to you, in our workshop or with a jeweler near you.",
          "Most rings can go up or down by one or two sizes, within US 3 to 12. Bands with stones all the way around cannot be resized, so we make yours again in the new size, once. After that, we resize at a price that we tell you first.",
        ],
      },
      {
        heading: "Looking after your jewelry",
        body: [
          [
            "Clean it with warm water, a little mild soap and a soft brush, and dry it with a lint-free cloth.",
            "Take it off before swimming, the gym, gardening or cleaning. Put it on after perfume and lotion.",
            "Store each piece in its own pouch, so that harder stones do not scratch softer metal.",
            "Silver darkens with time. A silver cloth brings back its shine.",
            "Once a year, have a jeweler check the prongs and the clasp.",
          ],
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    summary:
      "What we collect, why, who sees it and the choices you have. We do not sell your personal information.",
    sections: [
      {
        heading: "Who we are",
        body: [
          `This website is run by ${seller}. For any question about your information, email ${email}.`,
        ],
      },
      {
        heading: "What we collect",
        body: [
          [
            "What you give us when you write to us or order: your name, email, telephone number and delivery address, your ring size, and what you ask or tell us.",
            "What every browser sends: your IP address, the type of browser and the pages it asks for. Our website host uses the IP address to find your country, so that we can show the right ring sizes and delivery notes.",
            "What you type into the search box. An AI service reads the words to find matching designs. Please leave personal details out of it.",
            "That you have paid. You enter your card details on the page of our payment provider, and we never see your full card number.",
          ],
        ],
      },
      {
        heading: "What we use it for",
        body: [
          [
            "To answer you, and to make, deliver and look after your order.",
            "To meet tax, customs and accounting rules.",
            "To protect you and us from card fraud.",
            "To send you news, only if you signed up for it. You can unsubscribe at any time.",
          ],
        ],
      },
      {
        heading: "Who sees it",
        body: [
          "The companies that help us serve you, and only for that work: our payment provider, the courier and customs broker, our website host, the services we use for email and messages, and the AI service behind the search box. We also share information when the law requires it.",
          "We do not sell your personal information, and we do not share it for advertising.",
        ],
      },
      {
        heading: "Cookies and tracking",
        body: [
          "This site sets two small cookies. One remembers the country you shop from, for a year. The other notes that we told you about it. Retailers who sign in get a third, which keeps them signed in. We use no advertising, analytics or tracking cookies.",
          "Your bag and your wishlist are kept in your own browser. They reach us only when you send an order.",
          "We do not track you on other websites, so the site behaves the same when your browser sends a Do Not Track or Global Privacy Control signal.",
        ],
      },
      {
        heading: "Where it is kept, and for how long",
        body: [
          "Our team works in India, and some of the companies that help us keep data in the United States and in other countries. We keep order records for as long as tax and accounting law asks, and inquiries for up to two years.",
          "The site is served over an encrypted connection, and only the people who need your information can see it. If a breach ever affects it, we tell you without delay.",
        ],
      },
      {
        heading: "Your choices",
        body: [
          "You can ask us what we hold about you, and ask for a copy, a correction or its deletion. Write from the email address you used with us, so that we know it is you. We answer within 30 days, and we treat you no differently for asking.",
          "The law gives you these rights in California and a growing number of other states, and in the United Kingdom, the European Union, Australia and the United Arab Emirates. We give them to everyone.",
        ],
      },
      {
        heading: "Children",
        body: [
          "This store is for adults. We do not knowingly collect information from children under 13. If you think a child has written to us, tell us and we delete it.",
        ],
      },
      {
        heading: "Changes",
        body: [
          "When we change this policy, we post the new version here with its date.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Sale",
    summary: "What you and we agree to when you buy from us, in plain words.",
    sections: [
      {
        heading: "Who you buy from",
        body: [
          `You buy from ${seller}. We make our jewelry in our own workshop in India and sell it to you directly, online.`,
        ],
      },
      {
        heading: "When the sale is made",
        body: [
          "The order you send from the bag is a request. The sale is made when we have confirmed it in writing and your payment has gone through. You need to be 18 or older to order.",
        ],
        more: ["/policies/orders-and-payment", "Orders & Payment"],
      },
      {
        heading: "What you see and what you get",
        body: [
          "The pictures on this site are studio pictures of each design in the stone and metal you choose. We send you pictures of your own piece before it ships.",
          "We always say whether a stone is natural or lab-grown. Carat weights are approximate, and your certificate states the exact weight. Natural stones differ a little in color and character, and many gemstones are treated, as our gemstone guide explains.",
        ],
        more: ["/guide/gemstones", "Gemstone guide"],
      },
      {
        heading: "Delivery, returns and warranty",
        body: [
          "Our pages on shipping, returns and the limited lifetime warranty are part of these terms. The piece is yours, and at your risk, from the moment you sign for it.",
        ],
        more: ["/policies", "All policies"],
      },
      {
        heading: "Our responsibility",
        body: [
          "If we get something wrong, we put it right as those pages describe. Beyond that, what we owe you is limited to the price you paid for the piece. This limits nothing that the law does not let us limit.",
        ],
      },
      {
        heading: "Our designs and pictures",
        body: [
          "The designs, pictures, films and words on this site belong to us or to the people we credit. You may not copy them to sell or to show as your own.",
        ],
        more: ["/credits", "Credits"],
      },
      {
        heading: "If we disagree",
        body: [
          "Please tell us first. Most things are solved by email within days.",
          "The consumer protection law of the state or country where you live always applies to your purchase. In all other respects these terms follow the law of India, where we are based.",
        ],
      },
      {
        heading: "Retailers",
        body: [
          "Retailers buy under our trade agreement, which takes the place of these terms.",
        ],
        more: ["/stockists", "Become a stockist"],
      },
      {
        heading: "Changes",
        body: [
          "The terms on this page on the day you pay are the ones that apply to your order.",
        ],
      },
    ],
  },
  {
    slug: "accessibility",
    title: "Accessibility",
    summary:
      "How we keep this store usable for everyone, and how to reach a person when something gets in your way.",
    sections: [
      {
        heading: "Our aim",
        body: [
          "We want everyone to be able to use this store. We work toward level AA of the Web Content Accessibility Guidelines (WCAG) 2.2.",
        ],
      },
      {
        heading: "What we do",
        body: [
          [
            "You can use every page with a keyboard alone.",
            "Pictures that carry meaning are described for screen readers.",
            "The film on the homepage can be paused, and it has no spoken words. Films stay still when your device is set to reduce motion.",
            "You can zoom in to twice the size and still read and use every page.",
          ],
        ],
      },
      {
        heading: "If something gets in your way",
        body: [
          `Email ${email}, or call or message us at ${phone}. Tell us the page and what happened. We reply within one business day.`,
          "We can also do by telephone, email or video call everything that this site does: show you designs, answer questions, give you prices and take your order.",
        ],
      },
    ],
  },
];

export const policyBySlug = new Map(policies.map((p) => [p.slug, p]));
