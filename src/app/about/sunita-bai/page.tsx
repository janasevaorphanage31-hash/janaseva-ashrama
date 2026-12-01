import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container, PageHero, Section } from "@/components/ui";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sunita Bai — Head Caregiver & Matron | Janaseva Ashrama Bangalore",
  description:
    "Meet Sunita Bai, Head Caregiver & Matron at Janaseva Ashrama (Makkala Ashraya Kendra) in Turahalli, Bengaluru. Over 10 years of dedicated daily child care, nutrition planning, and safeguarding for 25 resident boys.",
  alternates: {
    canonical: `${SITE.url}/about/sunita-bai`,
  },
  openGraph: {
    title: "Sunita Bai — Head Caregiver & Matron | Janaseva Ashrama",
    description:
      "Over 10 years nurturing 25 resident boys at Janaseva Ashrama in Bengaluru under JJ Act KA18CH0242 child safeguarding standards.",
    url: `${SITE.url}/about/sunita-bai`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "profile",
    images: [
      {
        url: `${SITE.url}/media/real-matron-mentorship.jpg`,
        width: 1120,
        height: 840,
        alt: "Matron Mentoring Resident Boys at Janaseva Ashrama Bangalore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sunita Bai — Head Caregiver & Matron | Janaseva Ashrama",
    description: "Meet the residential caregiving leadership behind Janaseva Ashrama, Bengaluru.",
    images: [`${SITE.url}/media/real-matron-mentorship.jpg`],
  },
};

export default function SunitaBaiProfilePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${SITE.url}/about/sunita-bai#webpage`,
        url: `${SITE.url}/about/sunita-bai`,
        name: "Sunita Bai — Head Caregiver & Matron | Janaseva Ashrama Bangalore",
        dateModified: "2026-11-30T12:00:00+05:30",
        mainEntity: {
          "@id": `${SITE.url}/about/sunita-bai#person`,
        },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".speakable-summary"],
        },
      },
      {
        "@type": "Person",
        "@id": `${SITE.url}/about/sunita-bai#person`,
        name: "Sunita Bai",
        jobTitle: "Head Caregiver & Matron",
        description:
          "Head Caregiver and Matron at Janaseva Ashrama (Makkala Ashraya Kendra) in Turahalli, Bengaluru, overseeing daily nutrition, morning and evening prayer routines, child safeguarding under JJ Act KA18CH0242, and donor hospitality for 25 resident boys.",
        url: `${SITE.url}/about/sunita-bai`,
        worksFor: {
          "@type": "NGO",
          "@id": `${SITE.url}/#organization`,
          name: SITE.name,
          legalName: SITE.legalName,
          url: SITE.url,
        },
        knowsAbout: [
          "Child Care Institution Operations (JJ Act 2015)",
          "Pediatric Nutrition & Daily Annadana Menu Planning",
          "Residential Child Safeguarding & Dignity Protocols",
          "80G Donor Visit & Birthday Seva Coordination",
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog & Guides",
            item: `${SITE.url}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Sunita Bai (Head Caregiver)",
            item: `${SITE.url}/about/sunita-bai`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs
        items={[
          { label: "Blog & Guides", href: "/blog" },
          { label: "Sunita Bai (Head Caregiver)" },
        ]}
      />
      <PageHero
        eyebrow="Residential Leadership & E-E-A-T Profile"
        title="Sunita Bai — Head Caregiver & Matron"
        lead="Over 10 years of dedicated residential nurturing, nutritious Annadana kitchen stewardship, and child safeguarding for 25 boys at Janaseva Ashrama, Bengaluru."
      />

      <Section tone="cream" className="py-12">
        <Container className="max-w-4xl">
          <div className="speakable-summary rounded-3xl bg-white p-6 md:p-8 border border-stone-200 shadow-sm mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6 border-b border-stone-200">
              <div className="w-16 h-16 rounded-2xl bg-emerald-900 text-white flex items-center justify-center font-serif text-2xl font-bold shrink-0">
                SB
              </div>
              <div>
                <span className="inline-block px-3 py-1 bg-amber-400/30 text-amber-950 text-xs font-bold rounded-full mb-2">
                  Verified Institution Author · Janaseva Ashrama
                </span>
                <h2 className="font-display text-2xl font-bold text-stone-900">
                  Sunita Bai
                </h2>
                <p className="text-sm text-stone-600">
                  Head Caregiver &amp; Matron · Turahalli Campus, South Bengaluru (JJ Act KA18CH0242)
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4 text-sm md:text-base text-stone-700 leading-relaxed">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
                <Image
                  src="/media/real-matron-mentorship.jpg"
                  alt="Caregiver and teacher guiding resident boys during evening study session at Janaseva Ashrama"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 800px"
                />
              </div>
              <p>
                With more than a decade of full-time residential caregiving experience in Bengaluru, <strong>Sunita Bai</strong> oversees the daily rhythm of home life for all 25 resident boys (ages 7–18) at Janaseva Ashrama. From 5:30 AM morning wake-up prayers to hot kitchen meals, school bag checks, health monitoring, and evening study routines, her focus ensures every child grows up in a warm, structured family atmosphere rather than an impersonal institution.
              </p>
              <blockquote className="rounded-2xl bg-cream/80 p-5 border-l-4 border-saffron italic text-teal-950 font-medium">
                &ldquo;When you fill a child&apos;s plate, you don&apos;t just nourish a body — you restore a child&apos;s belief that the world is kind.&rdquo;
              </blockquote>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="rounded-2xl bg-stone-50 p-4 border border-stone-200">
                <strong className="block text-stone-900 text-sm mb-1">Daily Annadana Stewardship</strong>
                <p className="text-stone-600 leading-relaxed">
                  Supervises fresh 3-meal daily kitchen preparation, menu rotation, and festival Payasam feasts.
                </p>
              </div>
              <div className="rounded-2xl bg-stone-50 p-4 border border-stone-200">
                <strong className="block text-stone-900 text-sm mb-1">JJ Act Compliance &amp; Safety</strong>
                <p className="text-stone-600 leading-relaxed">
                  Enforces Child Safeguarding &amp; privacy protocols for visitor interactions and photography.
                </p>
              </div>
              <div className="rounded-2xl bg-stone-50 p-4 border border-stone-200">
                <strong className="block text-stone-900 text-sm mb-1">Family &amp; Milestone Hosts</strong>
                <p className="text-stone-600 leading-relaxed">
                  Coordinates birthday, anniversary, and memorial visits as well as personalized WhatsApp video blessings.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 md:p-8 border border-stone-200 shadow-sm mb-8">
            <h2 className="font-display text-xl font-bold text-stone-900 mb-4">
              Published Guides &amp; Institutional Contributions
            </h2>
            <div className="rounded-2xl bg-cream/60 p-5 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-stone-900 text-base">
                  How to Sponsor Meals (Annadana) &amp; Donate to Orphanages in Bangalore (2026 Guide)
                </h3>
                <p className="text-xs text-stone-600 mt-1">
                  Covers JJ Act Form 28 verification (KA18CH0242), 80G Form 10AC tax exemption rules, meal cost breakdowns, and visiting guidelines.
                </p>
              </div>
              <Link
                href="/stories/sponsor-meals-orphanage-bangalore-guide"
                className="shrink-0 rounded-xl bg-teal-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-950 transition"
              >
                Read Guide &rarr;
              </Link>
            </div>

            <div className="mt-6 pt-5 border-t border-stone-100 flex flex-wrap gap-3 text-xs font-bold">
              <Link href="/transparency" className="text-emerald-800 hover:underline">
                View Official Statutory Certificates &rarr;
              </Link>
              <Link href="/donate" className="text-saffron-dark hover:underline">
                Sponsor a Meal (80G Tax Exempt) &rarr;
              </Link>
              <Link href="/celebrate-birthday" className="text-teal-900 hover:underline">
                Celebrate a Birthday with 25 Boys &rarr;
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
