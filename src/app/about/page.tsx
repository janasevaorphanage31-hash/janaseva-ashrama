import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, MapPin, Phone, Mail, FileText, Heart, ArrowRight } from "lucide-react";
import { SITE, FORM_10AC } from "@/lib/site";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DONOR_BROCHURES } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "About Janaseva Ashrama | Licensed Children's Home Bangalore",
  description:
    "Learn about Janaseva Ashrama, founded in 2013 in Turahalli, Bengaluru. JJ Act KA18CH0242, Section 80G, 12AA & MCA CSR-1 registered residential home for 25 children.",
  alternates: {
    canonical: `${SITE.url}/about`,
  },
  openGraph: {
    title: "About Janaseva Ashrama | Licensed Children's Home Bangalore",
    description:
      "Founded in 2013 in Bengaluru, nurturing 25 resident scholars with daily meals, schooling, healthcare, and complete statutory transparency.",
    url: `${SITE.url}/about`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${SITE.url}/about#webpage`,
    url: `${SITE.url}/about`,
    name: "About Janaseva Ashrama",
    description:
      "Institutional overview, leadership, and government registrations for Janaseva Ashrama in Turahalli, Bengaluru.",
    about: { "@id": `${SITE.url}/#organization` },
    mainEntity: { "@id": `${SITE.url}/#organization` },
    inLanguage: "en-IN",
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />

      <header className="space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
          Registered Since April 2013 · Bengaluru South
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-teal-950 leading-tight">
          About Janaseva Ashrama
        </h1>
        <p className="speakable-summary text-base sm:text-lg text-teal-950/80 max-w-3xl leading-relaxed">
          <strong>Janaseva Ashrama</strong> (operated by {SITE.legalName}) is a government-licensed
          residential children&apos;s home in Turahalli, Subramanyapura, Bengaluru, nurturing 25
          resident scholars with wholesome daily meals, formal schooling, pediatric care, and
          values-based mentorship.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "JJ Act Form 28", value: SITE.jjActNumber, sub: "Valid through 2030" },
          { label: "Section 80G URN", value: FORM_10AC.urn, sub: "50% Tax Deduction" },
          { label: "MCA CSR-1", value: SITE.csrNumber, sub: "Section 135 Eligible" },
          { label: "Society PAN", value: SITE.pan, sub: "Section 12AA Certified" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl bg-white p-5 border border-teal-900/10 shadow-xs space-y-1"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-teal-950/55">
              {item.label}
            </p>
            <p className="font-mono text-sm font-black text-teal-950 break-all">{item.value}</p>
            <p className="text-xs text-emerald-700 font-semibold">{item.sub}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 border border-teal-900/10 shadow-xs space-y-3">
          <h2 className="font-display text-xl font-bold text-teal-950">Our Care &amp; Mission</h2>
          <p className="text-sm text-teal-950/80 leading-relaxed">
            Every resident child receives three freshly cooked vegetarian meals daily, evening milk
            and snacks, formal schooling in recognized English and Kannada medium schools, uniforms,
            books, evening tutoring, and routine medical checkups in a dignified family atmosphere.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              href="/about/sunita-bai"
              className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3.5 py-2 text-xs font-bold text-teal-950 hover:bg-sand/80 transition"
            >
              Meet Matron Sunita Bai
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/campus"
              className="inline-flex items-center gap-1.5 rounded-full bg-teal-950 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-900 transition"
            >
              Explore Campus &amp; Routine
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="rounded-3xl bg-teal-950 p-6 text-white space-y-3">
          <h2 className="font-display text-xl font-bold">Visit or Contact Us</h2>
          <p className="flex items-start gap-2 text-sm text-white/85">
            <MapPin className="h-4 w-4 text-gold shrink-0 mt-0.5" aria-hidden="true" />
            <span>{SITE.address}</span>
          </p>
          <p className="flex items-center gap-2 text-sm text-white/85">
            <Phone className="h-4 w-4 text-gold shrink-0" aria-hidden="true" />
            <a href={`tel:${SITE.phoneIntl}`} className="hover:text-gold transition">
              +91 {SITE.phone}
            </a>
          </p>
          <p className="flex items-center gap-2 text-sm text-white/85">
            <Mail className="h-4 w-4 text-gold shrink-0" aria-hidden="true" />
            <a href={`mailto:${SITE.email}`} className="hover:text-gold transition">
              {SITE.email}
            </a>
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              href="/transparency"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 transition"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              View Legal Certificates
            </Link>
            <Link
              href="/donate"
              className="inline-flex items-center gap-1.5 rounded-full bg-saffron px-3.5 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition"
            >
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              Support Our Children
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-teal-950">
          Official Donor Brochures (PDF)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DONOR_BROCHURES.map((doc) => (
            <a
              key={doc.url}
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-white p-4 border border-teal-900/10 hover:border-saffron/50 transition space-y-1.5"
            >
              <span className="inline-block rounded-md bg-saffron/12 px-2 py-0.5 text-[10px] font-bold text-saffron-dark">
                {doc.badge}
              </span>
              <p className="text-sm font-bold text-teal-950 leading-snug">{doc.title}</p>
              <p className="text-xs text-teal-950/65 line-clamp-2">{doc.description}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
