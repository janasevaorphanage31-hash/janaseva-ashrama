import type { Metadata } from "next";
import { Track } from "@/components/Track";
import { PageHero } from "@/components/ui";
import { TodaySection } from "@/components/sections/TodaySection";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getTodayUpdates } from "@/lib/content";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Today at Janaseva · Daily Needs & Live Updates · Janaseva Ashrama",
  description:
    "Real-time daily updates, immediate shelter needs, and today's urgent grocery and care requirements at Janaseva Ashrama Bangalore.",
  alternates: {
    canonical: `${SITE.url}/today`,
  },
  openGraph: {
    title: "Today at Janaseva · Daily Life & Real-time Updates",
    description: "See what 25 boys are doing today at Janaseva Ashrama Bangalore.",
    url: `${SITE.url}/today`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Today at Janaseva Ashrama",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Today at Janaseva · Janaseva Ashrama Bangalore",
    description: "Daily moments and urgent care needs for 25 boys in Bangalore.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

export default async function TodayPage() {
  const updates = await getTodayUpdates();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE.url}/today#webpage`,
        url: `${SITE.url}/today`,
        name: "Today at Janaseva · Daily Needs & Live Updates · Janaseva Ashrama",
        description:
          "Real-time daily updates, immediate shelter needs, and today's urgent grocery and care requirements for 25 boys at Janaseva Ashrama Bangalore.",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: updates.slice(0, 12).map((u, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: u.title,
            description: u.body,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Today at Janaseva", item: `${SITE.url}/today` },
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
      <Breadcrumbs items={[{ label: "Today at Janaseva" }]} />
      <Track event="need_view" />
      <PageHero eyebrow="Needs" title="Today at Janaseva" lead="Daily updates, real moments and what the home needs right now." />
      <TodaySection updates={updates} standalone />
    </>
  );
}
