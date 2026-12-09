import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PageHero } from "@/components/PageHero";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact The Sunrise Group · Jewellers. Call ${site.phone}, WhatsApp us, email ${site.email} or visit ${site.address.full}.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const cards = [
    { icon: Phone, title: "Call", value: site.phone, href: site.phoneHref },
    {
      icon: MessageCircle,
      title: "WhatsApp",
      value: "Chat with a jeweller",
      href: site.whatsappHref,
    },
    {
      icon: Mail,
      title: "Email",
      value: site.email,
      href: `mailto:${site.email}`,
    },
    {
      icon: MapPin,
      title: "Visit",
      value: site.address.full,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.full)}`,
    },
  ];
  return (
    <>
      <PageHero
        crumbs={[{ label: "Contact" }]}
        eyebrow="We are here to help"
        title="Contact us"
        intro="Questions about a piece, a bespoke idea, or a trade enquiry? Reach us directly, whichever way suits you."
      />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 lg:grid-cols-[1fr_1.3fr] lg:px-8">
        <div className="space-y-4">
          {cards.map((c) => (
            <a
              key={c.title}
              href={c.href}
              target={c.href.startsWith("http") ? "_blank" : undefined}
              rel={
                c.href.startsWith("http") ? "noopener noreferrer" : undefined
              }
              className="flex items-center gap-5 rounded-3xl bg-white p-6 ring-1 ring-line transition hover:ring-maroon/40"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-maroon-soft text-maroon">
                <c.icon className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="eyebrow block">{c.title}</span>
                <span className="mt-1 block text-lg">{c.value}</span>
              </span>
            </a>
          ))}
          <p className="flex items-center gap-2 px-2 text-sm text-muted">
            <Clock className="h-4 w-4" aria-hidden /> {site.hours}
          </p>
        </div>
        <div className="rounded-3xl bg-white p-6 ring-1 ring-line lg:p-8">
          <p className="font-display text-3xl">Send us a message</p>
          <p className="mt-1 text-sm text-muted">
            We reply within one business day.
          </p>
          <EnquiryForm kind="General" />
        </div>
      </section>
    </>
  );
}
