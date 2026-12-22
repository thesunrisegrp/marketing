import { Mail, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Breadcrumbs } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { photos } from "@/lib/photos";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us · Client Services & Appointments",
  description: `Contact Aurevane client services: call ${site.phone}, message a jeweller on WhatsApp, email ${site.email}, or book a private video appointment.`,
  alternates: { canonical: "/contact" },
};

const ways = [
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Message a jeweller",
    href: site.whatsappHref,
  },
  {
    icon: Mail,
    label: "Email",
    value: site.email,
    href: `mailto:${site.email}`,
  },
  { icon: Phone, label: "Call us", value: site.phone, href: site.phoneHref },
];

const steps = [
  "Tell us what you have in mind and a time that suits you.",
  "We confirm by email with a private link for Google Meet, Zoom or WhatsApp video.",
  "Your jeweller prepares a selection and shows it to you live, under the loupe.",
];

export default function ContactPage() {
  return (
    <>
      <section className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="px-5 pb-14 pt-6 lg:px-10 lg:pb-24 min-[1440px]:pl-[max(2.5rem,calc((100vw-1440px)/2+2.5rem))]">
          <Breadcrumbs items={[{ label: "Contact us" }]} />
          <h1 className="mt-14 font-display text-[3rem] leading-[1.02] sm:text-6xl lg:mt-24 xl:text-7xl">
            Contact us
          </h1>
          <p className="mt-6 max-w-md text-[1rem] leading-[1.8] text-muted">
            A jeweller answers every message personally: to help you choose, to
            find a particular stone, or to follow a piece from our workshop to
            your door.
          </p>
          <ul className="mt-12 max-w-md divide-y divide-line border-y border-line">
            {ways.map(({ icon: Icon, label, value, href }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    href.startsWith("http") ? "noopener noreferrer" : undefined
                  }
                  className="group flex items-center gap-5 py-5"
                >
                  <Icon
                    className="h-5 w-5 shrink-0"
                    strokeWidth={1.3}
                    aria-hidden
                  />
                  <span>
                    <span className="block text-[0.82rem] text-muted">
                      {label}
                    </span>
                    <span className="mt-0.5 block font-display text-[1.35rem] group-hover:text-maroon">
                      {value}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[0.92rem] text-muted">{site.hours}.</p>
        </div>
        <div
          id="book"
          className="scroll-mt-24 bg-champagne px-5 py-14 lg:px-16 lg:py-20 xl:px-24"
        >
          <h2 className="font-display text-4xl">Write to us</h2>
          <EnquiryForm kind="General" />
        </div>
      </section>

      <section
        id="appointment"
        className="scroll-mt-24 bg-maroon-deep text-white lg:grid lg:grid-cols-2"
      >
        <div className="relative aspect-[4/5] overflow-hidden lg:order-2 lg:aspect-auto lg:min-h-[720px]">
          <Photo
            photo={photos.appointment}
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
        <div className="flex flex-col items-start justify-center px-6 py-16 lg:px-10 lg:py-24 min-[1440px]:pl-[max(2.5rem,calc((100vw-1440px)/2+2.5rem))]">
          <h2 className="max-w-lg font-display text-4xl leading-tight lg:text-[3.2rem]">
            Meet a jeweller by video
          </h2>
          <p className="mt-6 max-w-md leading-[1.8] text-white/75">
            A private, unhurried conversation, wherever you are. See stones and
            settings move in the light before you decide. There is no charge and
            no obligation.
          </p>
          <ol className="mt-9 max-w-md space-y-5 border-t border-white/20 pt-8 leading-relaxed text-white/85">
            {steps.map((s, i) => (
              <li key={s} className="grid grid-cols-[2.2rem_1fr]">
                <span className="font-display text-xl leading-snug">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
          <div className="mt-10">
            {site.bookingUrl ? (
              <a
                href={site.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-light"
              >
                Choose a time
              </a>
            ) : (
              <a href="#book" className="btn btn-light">
                Ask for a time
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
