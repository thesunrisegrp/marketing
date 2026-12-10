import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Breadcrumbs } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { editorial } from "@/lib/photos";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us · Client Services & Appointments",
  description: `Contact Aurevane client services: call ${site.phone}, message a jeweller on WhatsApp, email ${site.email}, or book a private video appointment.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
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
          However you prefer to talk, a jeweller will answer personally: to help
          you choose, to find a particular stone, or to follow a piece from our
          workshop to your door.
        </p>
      </section>

      <section className="mx-auto grid max-w-[1440px] border-y border-line sm:grid-cols-3">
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
        ].map((c) => (
          <a
            key={c.label}
            href={c.href}
            target={c.href.startsWith("http") ? "_blank" : undefined}
            rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="group border-line px-8 py-12 text-center transition hover:bg-champagne sm:border-r sm:[&:nth-child(3)]:border-r-0"
          >
            <span className="eyebrow block">{c.label}</span>
            <span className="mt-4 block font-display text-[1.35rem]">
              {c.value}
            </span>
          </a>
        ))}
      </section>

      <section
        id="appointment"
        className="mx-auto grid max-w-[1440px] scroll-mt-28 gap-14 px-6 py-24 lg:grid-cols-2 lg:gap-24 lg:px-10 lg:py-28"
      >
        <div>
          <p className="eyebrow">Private appointments</p>
          <h2 className="mt-5 font-display text-4xl">
            Book a video appointment
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted">
            A private, unhurried conversation with one of our jewellers, by
            video call, wherever you are. We show you designs and stones live
            under the loupe, so you can see how each one moves in the light.
            There is no charge and no obligation.
          </p>
          <ol className="mt-8 max-w-md space-y-3 text-sm text-muted">
            <li>
              <span className="mr-3 font-display text-ink">I.</span>Tell us a
              little about what you have in mind and a time that suits you.
            </li>
            <li>
              <span className="mr-3 font-display text-ink">II.</span>We confirm
              by email with a private video link (Google Meet, Zoom or WhatsApp
              video).
            </li>
            <li>
              <span className="mr-3 font-display text-ink">III.</span>Your
              jeweller prepares a selection for you to see on the call.
            </li>
          </ol>
          {site.bookingUrl && (
            <a
              href={site.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-8"
            >
              Choose a time
            </a>
          )}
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
