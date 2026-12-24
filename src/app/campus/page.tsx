import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section } from "@/components/ui";
import { CampusAboutSection } from "@/components/sxo/CampusAboutSection";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE_LAST_UPDATED_ISO } from "@/lib/seo-schema";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Janaseva Ashrama & Active Campus | Turahalli",
  description:
    "Janaseva Ashrama in Turahalli, Bengaluru 560061: Govt JJ Act (KA18CH0242) home for 25 resident boys, daily routine, 10 AM–6 PM visits & 80G tax benefit.",
  alternates: {
    canonical: `${SITE.url}/campus`,
  },
  openGraph: {
    title: "About Janaseva Ashrama & Active Campus · Bengaluru",
    description:
      "Licensed Turahalli boys home (25 resident boys, JJ Act KA18CH0242, Est. 2013), visiting directions, daily routine, and proposed future campus vision.",
    url: `${SITE.url}/campus`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Janaseva Ashrama Active Campus in Turahalli, Bengaluru",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Janaseva Ashrama & Active Campus · Bengaluru",
    description: "Residential home & care for 25 boys in Turahalli, Bengaluru 560061.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

export default function CampusPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebPage", "AboutPage"],
        "@id": `${SITE.url}/campus#webpage`,
        url: `${SITE.url}/campus`,
        name: "About Janaseva Ashrama & Active Campus (Turahalli, Bengaluru)",
        description:
          "About Janaseva Ashrama's active Turahalli residential home caring for 25 boys in South Bengaluru, visiting hours, daily care schedule, statutory credentials, and future campus expansion roadmap.",
        dateModified: SITE_LAST_UPDATED_ISO,
        inLanguage: "en-IN",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".speakable-summary"],
        },
        mainEntity: {
          "@type": ["NGO", "ChildCare", "LocalBusiness"],
          "@id": `${SITE.url}/campus#localbusiness`,
          name: `${SITE.name} Campus (Turahalli, Bengaluru)`,
          url: `${SITE.url}/campus`,
          telephone: SITE.phoneIntl,
          image: `${SITE.url}/media/hero-star-hearts.jpg`,
          hasMap: {
            "@type": "Map",
            url: SITE.mapsPlaceUrl,
          },
          sameAs: [SITE.mapsUrl, SITE.mapsCidUrl],
          geo: {
            "@type": "GeoCoordinates",
            latitude: SITE.geo.latitude,
            longitude: SITE.geo.longitude,
          },
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: SITE.mapsRating.ratingValue,
            reviewCount: SITE.mapsRating.reviewCount,
            bestRating: "5",
            worstRating: "1",
          },
          address: {
            "@type": "PostalAddress",
            streetAddress: "#27, Gundu Thopu Turahalli, Near Govt School, Jayanagar housing Society Layout, Subramanyapura",
            addressLocality: SITE.city,
            addressRegion: SITE.state,
            postalCode: SITE.pincode,
            addressCountry: "IN",
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "About & Campus", item: `${SITE.url}/campus` },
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
      <Breadcrumbs items={[{ label: "About & Campus" }]} />
      <PageHero
        eyebrow="About Janaseva Ashrama · Turahalli, Bengaluru"
        title="A Licensed Home for 25 Boys Today. A Permanent Campus Tomorrow."
        lead={`Active since 2013 under ${SITE.legalName}, nurturing 25 orphaned and underserved boys (ages 7–18) with daily satvik meals, schooling, and motherly care at ${SITE.locality}, Bengaluru ${SITE.pincode}.`}
      />
      <CampusAboutSection />
      <Section id="future-expansion" tone="sand">
        <Container className="max-w-5xl">
          <div className="mb-6">
            <span className="inline-block rounded-md bg-gold px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-teal-950">
              Proposed Future Expansion (Separate from Current Operations)
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-teal-950">
              Future Permanent Campus Vision
            </h2>
            <p className="mt-1.5 text-sm text-teal-950/75">
              While the 25 boys live and study at our active Turahalli campus today, our trust is planning a permanent long-term expansion in three clear phases.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Phase 1", "Planning, approvals and foundational work"],
              ["Phase 2", "Construction and essential facilities"],
              ["Phase 3", "Learning, skills, health and community spaces"],
            ].map(([a, b]) => (
              <div key={a} className="rounded-3xl bg-white p-6 ring-1 ring-teal-900/10">
                <p className="text-xs font-bold uppercase tracking-[.2em] text-saffron-dark">{a}</p>
                <h2 className="mt-2 font-display text-xl font-bold text-teal-900">{b}</h2>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-3xl bg-teal-900 p-7 text-white">
            <h2 className="font-display text-2xl font-bold">Build with us</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">
              Support for the proposed project must be represented separately from current operational needs. We will publish verified funding progress and project documents as they become available.
            </p>
            <Link href="/corporate" className="mt-5 inline-block rounded-xl bg-saffron px-6 py-3 text-sm font-bold hover:bg-saffron-dark transition">
              Discuss project partnership
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
