import type { Metadata } from "next";
import { Container, PageHero, Section } from "@/components/ui";
import { CelebrateBirthdayClient } from "@/components/CelebrateBirthdayClient";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE } from "@/lib/site";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { buildWishVideoObjectsJsonLd, SITE_LAST_UPDATED_ISO } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "Anniversary, Pitru Smarane & Memorial Seva | Janaseva Ashrama",
  description:
    "Honor wedding anniversaries, parents' Pitru Smarane, or memorial days by sponsoring Annadana feasts for 25 boys in Bengaluru with 80G tax receipts.",
  keywords: [
    "memorial meal seva bangalore orphanage",
    "shraddha punyatithi annadana bangalore",
    "celebrate wedding anniversary at orphanage bangalore",
    "pitru smarane food donation bangalore",
    "special day celebration in ashrama bangalore",
    "janaseva ashrama memorial seva",
  ],
  alternates: {
    canonical: `${SITE.url}/celebrate-special-day`,
  },
  openGraph: {
    title: "Anniversary & Memorial Annadana Seva | Janaseva Ashrama Bangalore",
    description:
      "Honour wedding anniversaries, milestones, or Pitru Smarane memories by feeding 25 boys in Turahalli, Bengaluru with peace prayers and 80G receipts.",
    url: `${SITE.url}/celebrate-special-day`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/real-prayer-closeup.jpg`,
        width: 1200,
        height: 675,
        alt: "Anniversary and Memorial Annadana Prayer at Janaseva Ashrama",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Anniversary & Memorial Annadana Seva | Janaseva Ashrama",
    description: "Sponsor memorial meals or anniversary Annadana for 25 boys in Bengaluru.",
    images: [`${SITE.url}/media/real-prayer-closeup.jpg`],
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
        name: "Anniversary, Pitru Smarane & Memorial Seva | Janaseva Ashrama",
        description:
          "Honor wedding anniversaries, family milestones, or Pitru Smarane / memorial days by sponsoring Annadana feasts for 25 boys in Bengaluru.",
        dateModified: SITE_LAST_UPDATED_ISO,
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
            name: "Can I sponsor Pitru Smarane (memorial) or wedding anniversary meals for 25 children?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Families offer sacred Annadana feasts (₹2,500 festive lunch, ₹3,000 lunch & dinner, or ₹4,500 full-day meals) and prayer recitations (₹700 blessing video) on wedding anniversaries and departed elders' remembrance days. Every gift includes an instant 50% Section 80G receipt.",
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
      <Breadcrumbs items={[{ label: "Anniversary & Memorial Seva" }]} />
      <PageHero
        eyebrow="Anniversaries · Pitru Smarane · Family Milestones"
        title="Honour Anniversaries & Sacred Memories With Annadana"
        lead="Dedicate a nourishing meal or full-day feast for 25 resident boys in honour of wedding anniversaries, elders' Pitru Tithi remembrance, or career milestones in Bengaluru."
      />

      <Section className="py-10">
        <Container className="space-y-8">
          <AioAnswerCapsule
            id="special-day-quick-answer"
            eyebrow="Anniversary & Memorial Seva · Turahalli, Bengaluru"
            question="How do families dedicate wedding anniversary or memorial (Pitru Smarane) meals at Janaseva Ashrama?"
            answer="Families dedicate a festive satvik lunch (₹2,500), two full meals (₹3,000), or full-day 4-meal Annadana (₹4,500) in honour of their anniversary or departed elders. The 25 boys offer sacred peace prayers mentioning your family's names, and an instant 50% Section 80G tax receipt is sent to your WhatsApp."
            primaryCta={{ label: "Select Seva Package ↓", href: "#special-day-packages" }}
            secondaryCta={{ label: "Birthday Celebrations Hub →", href: "/celebrate-birthday" }}
          />
          <div id="special-day-packages">
            <CelebrateBirthdayClient content={siteContent} wishVideos={siteContent.wishVideos} />
          </div>
        </Container>
      </Section>
    </div>
  );
}
