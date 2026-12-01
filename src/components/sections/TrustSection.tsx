import Link from "next/link";
import { Chip, Container, Head, Section } from "../ui";
import { BANK_DETAILS, SITE } from "@/lib/site";
import type { SiteContentMap } from "@/lib/site-content";

const TRUST_PILLARS = [
  {
    icon: (
      <svg className="h-6 w-6 text-teal-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    badge: "Bank Security",
    title: "256-Bit Bank-Grade Encryption",
    desc: "Payments are processed securely via RBI-authorized Razorpay. Zero card numbers, UPI PINs, or banking credentials are ever stored on our servers.",
  },
  {
    icon: (
      <svg className="h-6 w-6 text-teal-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    badge: "Govt Licensed",
    title: "JJ Act Registered Orphanage (KA18CH0242)",
    desc: "Officially registered Child Care Institution under Directorate of Child Protection, Govt of Karnataka (Form 28, capacity 25 boys, age 07-18).",
  },
  {
    icon: (
      <svg className="h-6 w-6 text-teal-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
    badge: "Official Record",
    title: "Instant Digital Receipts (80G)",
    desc: "Automated server-generated receipts with a unique public verification reference are issued immediately. Download anytime or receive via WhatsApp.",
  },
  {
    icon: (
      <svg className="h-6 w-6 text-teal-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
      </svg>
    ),
    badge: "Privacy Guaranteed",
    title: "Anonymous Giving Respected",
    desc: "Support silently with a single checkbox. Your personal name and contact details remain strictly confidential and will never appear on public impact walls.",
  },
  {
    icon: (
      <svg className="h-6 w-6 text-teal-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    badge: "Child Ethics",
    title: "Child Safeguarding & Dignity",
    desc: "We strictly observe child safeguarding policies. Children are never used as emotional conversion tokens or promotional objects. Consent is paramount.",
  },
  {
    icon: (
      <svg className="h-6 w-6 text-teal-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    badge: "Accountability",
    title: "100% Verified Needs Allocation",
    desc: "Donations directly fund concrete items: nutritious meals, textbooks, healthcare, and hygiene. No artificial inflation or unverified administrative overhead.",
  },
];

export function TrustSection({ content }: { content?: Partial<SiteContentMap> } = {}) {
  const marqueePillars = [...TRUST_PILLARS, ...TRUST_PILLARS];
  const phone = content?.contactPhone || SITE.phone;
  const whatsappUrl = content?.socialWhatsapp || `https://wa.me/${SITE.whatsapp}`;

  return (
    <Section id="trust" tone="white" className="overflow-hidden py-12 md:py-16">
      <Container>
        <div className="mb-3">
          <Chip tone="teal">Before You Give</Chip>
        </div>
        <Head
          eyebrow="Trust & Accountability"
          title="Your contribution is protected, verified and spent with dignity"
          lead="Giving should be effortless, clear, and founded on genuine accountability. Here is how your generosity is safeguarded from checkout to real impact."
        />
      </Container>

      {/* ── 6 TRUST PILLARS IN CONTINUOUS HORIZONTAL MOVING MOVEMENT ── */}
      <div className="relative w-full overflow-hidden py-4 mt-4">
        {/* Subtle Edge Gradients */}
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-12 sm:w-24 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-12 sm:w-24 bg-gradient-to-l from-white to-transparent" />

        {/* Horizontal Marquee Track with Pause on Hover */}
        <div className="animate-marquee-slow flex gap-5 w-max hover:cursor-grab active:cursor-grabbing">
          {marqueePillars.map((pillar, idx) => (
            <div
              key={`${pillar.title}-${idx}`}
              className="w-[290px] sm:w-[350px] shrink-0 rounded-3xl border border-teal-900/10 bg-sand/30 p-6 transition-all duration-300 hover:bg-white hover:shadow-lg hover:border-teal-900/25 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-800/10 text-teal-900 shadow-2xs">
                    {pillar.icon}
                  </div>
                  <span className="rounded-md bg-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-900 ring-1 ring-teal-900/10">
                    {pillar.badge}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base sm:text-lg font-bold text-teal-900 leading-snug">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-teal-950/75">
                  {pillar.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-teal-900/10 flex items-center justify-between text-[11px] font-semibold text-emerald-800">
                <span>✓ Verified Commitment</span>
                <span>Janaseva Trust</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Container>
        {/* Quick Question / Direct Contact Strip */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-3xl bg-teal-900 p-6 text-white sm:flex-row sm:p-7 shadow-md">
          <div>
            <h4 className="font-display text-lg font-bold text-gold">
              Have questions or want to meet the boys in person?
            </h4>
            <p className="mt-1 text-xs sm:text-sm text-white/80">
              Speak directly with an Ashrama caregiver or trustee before making your contribution.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <a
              href={`tel:${phone}`}
              className="focus-ring inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-teal-900 hover:bg-gold transition shadow-xs"
            >
              <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 15.5c-1.2 0-2.4-.2-3.6-.6-.3-.1-.7 0-1 .2l-2.2 2.2c-2.8-1.4-5.1-3.8-6.6-6.6l2.2-2.2c.3-.3.4-.7.2-1-.4-1.1-.6-2.3-.6-3.5 0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1 0 9.4 7.6 17 17 17 .6 0 1-.4 1-1v-3.5c0-.6-.4-1-1-1z" />
              </svg>
              <span>Call {phone}</span>
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-xs"
            >
              <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67ZM8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.65 7.89 7 8.5 7 9.71C7 10.93 7.89 12.1 8 12.27C8.14 12.44 9.76 14.94 12.25 16C12.84 16.27 13.3 16.42 13.66 16.53C14.25 16.72 14.79 16.69 15.22 16.63C15.7 16.56 16.68 16.03 16.89 15.45C17.1 14.87 17.1 14.38 17.04 14.27C16.97 14.17 16.81 14.11 16.56 14C16.31 13.86 15.09 13.26 14.87 13.18C14.64 13.1 14.5 13.06 14.31 13.3C14.15 13.55 13.67 14.11 13.53 14.27C13.38 14.44 13.24 14.46 13 14.34C12.74 14.21 11.94 13.95 11 13.11C10.26 12.45 9.77 11.64 9.62 11.39C9.5 11.15 9.61 11 9.73 10.89C9.84 10.78 10 10.6 10.1 10.45C10.23 10.31 10.27 10.2 10.35 10.04C10.43 9.87 10.39 9.73 10.33 9.61C10.27 9.5 9.77 8.26 9.56 7.77C9.36 7.29 9.16 7.35 9 7.34C8.86 7.34 8.7 7.33 8.53 7.33Z" />
              </svg>
              <span>WhatsApp</span>
            </a>
            <Link
              href="/transparency"
              className="focus-ring inline-flex items-center gap-1 rounded-xl border border-white/30 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10 transition"
            >
              Transparency Center →
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  );
}

