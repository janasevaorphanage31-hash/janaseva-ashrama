import type { Metadata } from "next";
import { CinematicHero } from "@/components/CinematicHero";
import { HorizontalMovingReel } from "@/components/HorizontalMovingReel";
import { HomeSectionsHub } from "@/components/HomeSectionsHub";
import { HomeAioSxoSection } from "@/components/sxo/HomeAioSxoSection";
import { Track } from "@/components/Track";
import {
  getDocuments,
  getMetrics,
  getTodayUpdates,
  getVerifiedPlatformTotals,
  getApprovedMedia,
} from "@/lib/content";
import { getSiteContentMap } from "@/lib/site-content";
import { FAQ_ITEMS } from "@/lib/faq";
import { SITE_LAST_UPDATED_ISO } from "@/lib/seo-schema";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: "Janaseva Ashrama: Verified Orphanage in Bangalore | 80G NGO",
  },
  description:
    "Support 25 orphaned children at Janaseva Ashrama, Bengaluru. Govt JJ Act (KA18CH0242) home offering Section 80G Form 10AC Annadana meals, birthdays & schooling.",
  keywords: [
    "best ngo in bangalore",
    "verified orphanage in bangalore",
    "janaseva ashrama bangalore",
    "donate to orphanage bangalore",
    "annadana meal sponsorship bangalore",
    "celebrate birthday in orphanage bangalore",
    "80g tax exemption ngo karnataka",
    "csr partner ngo bangalore",
  ],
  alternates: {
    canonical: SITE.url,
  },
};

export const revalidate = 3600; // 1 hour — keeps Neon Postgres well within the 100 CU-hrs/mo Free Tier

export default async function Home() {
  const [updates, docs, metrics, totals, siteContent, approvedMedia] = await Promise.all([
    getTodayUpdates(),
    getDocuments(),
    getMetrics(),
    getVerifiedPlatformTotals(),
    getSiteContentMap(),
    getApprovedMedia(),
  ]);

  const homeStructuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE.url}/#webpage`,
        url: SITE.url,
        name: "Janaseva Ashrama: Orphanage & Children's Home in Bangalore | 80G Tax Exemption",
        datePublished: "2013-04-02T00:00:00+05:30",
        dateModified: SITE_LAST_UPDATED_ISO,
        inLanguage: "en-IN",
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#organization` },
        description:
          "Official website of Janaseva Ashrama, a registered children's home & orphanage in Bengaluru, Karnataka nurturing 25 resident scholars with meals, shelter, education, and 80G tax exemption.",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".speakable-summary", "#hero-story"],
        },
        primaryImageOfPage: {
          "@type": "ImageObject",
          "@id": `${SITE.url}/#primaryimage`,
          url: `${SITE.url}/media/hero-star-hearts.jpg`,
          contentUrl: `${SITE.url}/media/hero-star-hearts.jpg`,
          width: 1200,
          height: 675,
          caption: "Janaseva Ashrama Children's Home & Orphanage Campus in Turahalli, Bengaluru",
        },
      },
      {
        "@type": "VideoObject",
        "@id": `${SITE.url}/#hero-video`,
        name: "Daily Annadana Prayers and Meals for 25 Children at Janaseva Ashrama Bangalore",
        description:
          "Authentic video of 25 resident students reciting daily prayers before receiving hot, nutritious Annadana meals at Janaseva Ashrama in Turahalli, Bengaluru.",
        thumbnailUrl: [
          `${SITE.url}/media/poster-desktop.webp?v=2`,
          `${SITE.url}/media/poster-mobile.webp?v=2`,
          `${SITE.url}/media/hero-star-hearts.jpg`,
        ],
        uploadDate: "2024-01-15T08:00:00+05:30",
        duration: "PT12S",
        contentUrl: `${SITE.url}/media/ashrama_video.mp4`,
        mainEntityOfPage: { "@id": `${SITE.url}/#webpage` },
        transcript:
          "25 resident boys at Janaseva Ashrama in Turahalli, Bengaluru chanting sacred universal gratitude prayers together before enjoying wholesome hot Annadana meals.",
        publisher: { "@id": `${SITE.url}/#organization` },
      },
      {
        "@type": "Event",
        "@id": `${SITE.url}/#birthday-celebrations`,
        name: "Daily Birthday, Anniversary & Memorial Annadana Celebrations with 25 Children",
        description:
          "Celebrate birthdays, marriage anniversaries, or memorial days by sponsoring fresh meals and visiting Janaseva Ashrama Bangalore. Children receive nutritious food and offer heartfelt prayer chants.",
        startDate: "2026-01-01T06:30:00+05:30",
        endDate: "2026-12-31T20:30:00+05:30",
        eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode",
        eventStatus: "https://schema.org/EventScheduled",
        image: [
          `${SITE.url}/media/real-birthday-cake-moment.jpg`,
          `${SITE.url}/media/real-birthday-hats-wishes.jpg`,
          `${SITE.url}/media/non-veg-biryani-feast.jpg?v=2`,
          `${SITE.url}/media/real-warm-milk-mugs.jpg`,
        ],
        performer: {
          "@type": "PerformingGroup",
          name: "Janaseva Ashrama Resident Children Prayer Group",
        },
        eventSchedule: {
          "@type": "Schedule",
          startDate: "2026-01-01",
          endDate: "2026-12-31",
          repeatFrequency: "P1D",
          byDay: [
            "https://schema.org/Monday",
            "https://schema.org/Tuesday",
            "https://schema.org/Wednesday",
            "https://schema.org/Thursday",
            "https://schema.org/Friday",
            "https://schema.org/Saturday",
            "https://schema.org/Sunday",
          ],
          startTime: "06:30:00+05:30",
          endTime: "20:30:00+05:30",
        },
        location: {
          "@type": "Place",
          name: `${SITE.name} Children's Home`,
          address: {
            "@type": "PostalAddress",
            streetAddress: "#27, Gundu Thopu Turahalli, Near Govt School, Jayanagar housing Society Layout, Subramanyapura",
            addressLocality: SITE.city,
            addressRegion: SITE.state,
            postalCode: SITE.pincode,
            addressCountry: "IN",
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: SITE.geo.latitude,
            longitude: SITE.geo.longitude,
          },
        },
        organizer: {
          "@type": "NGO",
          "@id": `${SITE.url}/#organization`,
          name: SITE.name,
          url: SITE.url,
          telephone: SITE.phoneIntl,
          email: SITE.email,
        },
        offers: {
          "@type": "Offer",
          url: `${SITE.url}/celebrate-birthday`,
          price: "1500",
          priceCurrency: "INR",
          priceValidUntil: "2027-12-31",
          validFrom: "2024-01-01T00:00:00+05:30",
          availability: "https://schema.org/InStock",
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE.url}/#faq`,
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        id="home-seo-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeStructuredData) }}
      />
      <link
        rel="preload"
        as="image"
        href="/media/poster-mobile.webp?v=2"
        type="image/webp"
        media="(max-width: 767px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/media/poster-desktop.webp?v=2"
        type="image/webp"
        media="(min-width: 768px)"
        fetchPriority="high"
      />
      <Track event="visit" meta={{ page: "home" }} />

      {/* 1. Cinematic Opening (Awareness & Emotional Hook: 25 Boys Residential Orphanage) */}
      <CinematicHero content={siteContent} />

      {/* 2. Life in Motion at Janaseva Ashrama (A Day in the Life of 25 Orphaned Boys in Bengaluru) */}
      <HorizontalMovingReel />

      {/* 3. Organized Vertical Sections Hub (Drastically Cuts Mobile Scrolling Time & Gives App-Like Multi-Section Navigation) */}
      <HomeSectionsHub
        updates={updates}
        docs={docs}
        metrics={metrics}
        totals={totals}
        siteContent={siteContent}
        approvedMedia={approvedMedia}
      />

      {/* 4. Pure SSR AIO + SXO Quick Overview, Intent Router, Comparison Table & 80G Calculator */}
      <HomeAioSxoSection />
    </>
  );
}
