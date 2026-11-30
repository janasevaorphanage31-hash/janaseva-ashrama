import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section } from "@/components/ui";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Ashrama Campus & Future Facility Plan | Janaseva Ashrama Bangalore",
  description:
    "Explore the Janaseva Ashrama Turahalli, Subramanyapura residential facility and our proposed future campus expansion roadmap for healthcare, learning, and skill development.",
  alternates: {
    canonical: `${SITE.url}/campus`,
  },
  openGraph: {
    title: "Ashrama Campus & Facilities · Janaseva Ashrama Bangalore",
    description: "Explore the Janaseva Ashrama residential home in Turahalli, Bengaluru.",
    url: `${SITE.url}/campus`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/janaseva-ashrama-original.jpg`,
        width: 1200,
        height: 675,
        alt: "Janaseva Ashrama Campus Bangalore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ashrama Campus · Janaseva Ashrama Bangalore",
    description: "Residential facility & care for 25 boys in Turahalli, Bangalore.",
    images: [`${SITE.url}/media/janaseva-ashrama-original.jpg`],
  },
};

import { Breadcrumbs } from "@/components/Breadcrumbs";

export default function CampusPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE.url}/campus#webpage`,
        url: `${SITE.url}/campus`,
        name: "Ashrama Campus & Future Facility Plan | Janaseva Ashrama Bangalore",
        description:
          "Explore Janaseva Ashrama's Turahalli residential children's home in South Bengaluru and the proposed phased expansion plan for permanent classrooms, library, and healthcare spaces.",
        mainEntity: {
          "@type": "Place",
          name: `${SITE.name} Campus (Turahalli, Bengaluru)`,
          hasMap: SITE.mapsUrl,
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
          { "@type": "ListItem", position: 2, name: "Campus & Facilities", item: `${SITE.url}/campus` },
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
      <Breadcrumbs items={[{ label: "Campus & Facilities" }]} />
      <PageHero
        eyebrow="Proposed future project"
        title="A future campus we can build together."
        lead="The future campus is a proposal, not an existing facility. Its scope, funding progress and timelines will be updated only from verified project records."
      />
      <Section tone="cream">
        <Container className="max-w-5xl">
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
