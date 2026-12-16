import type { Metadata } from "next";
import { Container, PageHero, Section } from "@/components/ui";
import { CelebrateBirthdayClient } from "@/components/CelebrateBirthdayClient";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE } from "@/lib/site";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { buildWishVideoObjectsJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "Birthday, Anniversary & Memorial Seva | Janaseva Ashrama",
  description:
    "Celebrate birthdays, anniversaries, or memorial days with 25 boys at Janaseva Ashrama in Bengaluru. Book visits or Annadana meals with 80G tax benefit.",
  keywords: [
    "special day celebration in ashrama bangalore",
    "celebrate birthday in ashrama bangalore",
    "celebrate wedding anniversary at orphanage bangalore",
    "memorial meal seva bangalore orphanage",
    "shraddha punyatithi annadana bangalore",
    "sponsor meal on birthday bangalore",
    "janaseva ashrama celebration booking",
  ],
  alternates: {
    canonical: `${SITE.url}/celebrate-special-day`,
  },
  openGraph: {
    title: "Special Day Celebration at Janaseva Ashrama Bangalore",
    description:
      "Share your joyful milestones or sacred memories by feeding 25 resident children. Sponsor an Annadana feast or book an in-person visit slot today.",
    url: `${SITE.url}/celebrate-special-day`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Special Day Celebration at Janaseva Ashrama Bangalore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Special Day Celebration at Janaseva Ashrama Bangalore",
    description: "Sponsor meals or visit Janaseva Ashrama on your special day.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

import { getSiteContentMap } from "@/lib/site-content";

export default async function CelebrateSpecialDayPage() {
  const siteContent = await getSiteContentMap();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE.url}/celebrate-special-day#webpage`,
        url: `${SITE.url}/celebrate-special-day`,
        name: "Birthday, Anniversary & Memorial Seva | Janaseva Ashrama",
        description:
          "Celebrate birthdays, wedding anniversaries, or memorial days with 25 boys at Janaseva Ashrama in Bengaluru with Form 10AC 80G tax exemption.",
        inLanguage: "en-IN",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".speakable-summary"],
        },
      },
      {
        "@type": "Service",
        name: "Special Day Annadana & Prayer Sponsorship",
        provider: { "@id": `${SITE.url}/#organization`, "@type": "NGO", name: SITE.name },
        areaServed: { "@type": "City", name: "Bengaluru" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Special Day Seva", item: `${SITE.url}/celebrate-special-day` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "How can I sponsor a birthday, anniversary, or memorial feast at Janaseva Ashrama?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Choose a celebration package starting at ₹700 for a personalized 25-boy prayer and song video or ₹1,500–₹7,501 for cake cutting, school kits, or full-day Annadana meals. You can visit daily between 10:00 AM and 6:00 PM or celebrate remotely with instant Form 10AC 80G tax receipts.",
            },
          },
        ],
      },
      ...buildWishVideoObjectsJsonLd(
        siteContent.wishVideos,
        `${SITE.url}/celebrate-special-day`,
        `${SITE.url}/celebrate-special-day#webpage`
      ),
    ],
  };

  return (
    <div className="w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs items={[{ label: "Special Day Seva" }]} />
      <PageHero
        eyebrow="Special Day Seva"
        title="Celebrate Your Special Day with 25 Children"
        lead="Turn your Birthday, Wedding Anniversary, Memorial Day, or Family Milestone into an unforgettable day of nourishment and blessings at Janaseva Ashrama, Bengaluru."
      />

      <Section className="py-10">
        <Container className="space-y-8">
          <AioAnswerCapsule
            id="special-day-quick-answer"
            eyebrow="Special Day Seva · Turahalli, Bengaluru"
            question="How can I sponsor a birthday, anniversary, or memorial feast at Janaseva Ashrama?"
            answer="Choose a celebration package starting at ₹700 for a personalized 25-boy prayer and song video or ₹1,500–₹7,501 for cake cutting, school kits, or full-day Annadana meals. You can visit daily between 10:00 AM and 6:00 PM or celebrate remotely with instant Form 10AC 80G tax receipts."
            primaryCta={{ label: "Select Celebration Option ↓", href: "#special-day-packages" }}
            secondaryCta={{ label: "Donate General Annadana →", href: "/donate" }}
          />
          <div id="special-day-packages">
            <CelebrateBirthdayClient content={siteContent} wishVideos={siteContent.wishVideos} />
          </div>
        </Container>
      </Section>
    </div>
  );
}
