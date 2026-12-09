import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Breadcrumbs } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { editorial } from "@/lib/photos";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us · Client Services & Appointments",
  description: `Contact Sunrise Jewels client services: call ${site.phone}, message us on WhatsApp, email ${site.email}, or book an appointment at ${site.address.full}.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Sunrise Jewels, ${site.address.full}`)}`;
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-4 pt-6 lg:px-10">
        <Breadcrumbs items={[{ label: "Contact us" }]} />
      </div>

      <section className="mx-auto max-w-4xl px-6 pb-16 pt-14 text-center lg:pt-20">
        <p className="eyebrow">Client services</p>
        <h1 className="mt-6 font-display text-[2.6rem] leading-[1.08] sm:text-6xl">
          Contact us
        </h1>
        <p className="mx-auto mt-6 max-w-xl leading-relaxed text-muted">
          Our jewellers will help you choose a piece, find the right diamond,
          arrange a private appointment or follow up on an order.
        </p>
      </section>

      <section className="mx-auto grid max-w-[1440px] border-y border-line sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Call us", value: site.phone, href: site.phoneHref },
          {
            label: "WhatsApp",
            value: "Message a jeweller",
            href: site.whatsappHref,
          },
          {
            label: "Email",
            value: site.email,
            href: `mailto:${site.email}`,
          },
          { label: "Visit", value: site.address.full, href: mapHref },
        ].map((c) => (
          <a
            key={c.label}
            href={c.href}
            target={c.href.startsWith("http") ? "_blank" : undefined}
            rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="group border-line px-8 py-12 text-center transition hover:bg-champagne sm:border-r lg:[&:nth-child(4)]:border-r-0"
          >
            <span className="eyebrow block">{c.label}</span>
            <span className="mt-4 block font-display text-[1.35rem]">
              {c.value}
            </span>
          </a>
        ))}
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-14 px-6 py-24 lg:grid-cols-2 lg:gap-24 lg:px-10 lg:py-28">
        <div>
          <p className="eyebrow">Appointments</p>
          <h2 className="mt-5 font-display text-4xl">Book an appointment</h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted">
            Meet a jeweller in person or by video call. Tell us what you have in
            mind and we will prepare a selection of designs and stones for you.
          </p>
          <div className="mt-6">
            <EnquiryForm kind="General" />
          </div>
        </div>
        <div className="relative hidden aspect-[4/5] bg-champagne lg:block">
          <Photo
            id={editorial.faceJewels.id}
            alt={editorial.faceJewels.alt}
            sizes="45vw"
          />
        </div>
      </section>
    </>
  );
}
