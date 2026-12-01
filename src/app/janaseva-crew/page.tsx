import type { Metadata } from "next";
import { VolunteerForm } from "@/components/forms";
import { Container, PageHero, Section } from "@/components/ui";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { INTERESTS, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Janaseva Crew · Volunteer Your Skills · Janaseva Ashrama Bangalore",
  description:
    "Join the Janaseva Crew. Contribute your teaching, technology, design, photography, or mentoring skills to enrich the lives of 25 resident boys in Bengaluru.",
  alternates: {
    canonical: `${SITE.url}/janaseva-crew`,
  },
  openGraph: {
    title: "Volunteer with Janaseva Crew · Janaseva Ashrama Bangalore",
    description: "Contribute teaching, mentorship, or arts to empower 25 boys in Bangalore.",
    url: `${SITE.url}/janaseva-crew`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Janaseva Crew Volunteers Bangalore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Volunteer with Janaseva Crew · Janaseva Ashrama Bangalore",
    description: "Join weekend mentoring and skill giving for 25 resident boys in Bangalore.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

export default function CrewPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE.url}/janaseva-crew#webpage`,
        url: `${SITE.url}/janaseva-crew`,
        name: "Janaseva Crew · Volunteer Your Skills · Janaseva Ashrama Bangalore",
        description:
          "Apply to volunteer in Bengaluru with Janaseva Ashrama for weekend tutoring, English coaching, IT literacy, sports, arts, and healthcare camps for 25 resident boys.",
        potentialAction: {
          "@type": "JoinAction",
          name: "Join Janaseva Crew Volunteer Program",
          target: `${SITE.url}/janaseva-crew`,
          object: {
            "@type": "NGO",
            "@id": `${SITE.url}/#organization`,
            name: SITE.name,
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Janaseva Crew", item: `${SITE.url}/janaseva-crew` },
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
      <Breadcrumbs items={[{ label: "Janaseva Crew" }]} />
      <PageHero
        eyebrow="Janaseva Crew"
        title="Your time can become part of someone's ordinary day."
        lead="Teaching, technology, design, photography, events, marketing and many other skills can help. Applications are reviewed before participation."
      />
      <Section tone="cream">
        <Container className="max-w-xl">
          <VolunteerForm interests={INTERESTS.map((i) => ({ key: i.key, t: i.t }))} initial="Teaching" />
        </Container>
      </Section>
    </>
  );
}
