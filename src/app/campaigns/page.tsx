import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { CampaignsSection } from "@/components/sections/CampaignsSection";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SITE_LAST_UPDATED_ISO } from "@/lib/seo-schema";
import { getApprovedCampaigns } from "@/lib/content";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Community Fundraising Campaigns · Janaseva Ashrama Bangalore",
  description:
    "Start or support verified community campaigns for Janaseva Ashrama. Direct child meal, schooling & health support with Form 10AC 80G tax benefit.",
  alternates: {
    canonical: `${SITE.url}/campaigns`,
  },
  openGraph: {
    title: "Community Fundraising Campaigns · Janaseva Ashrama Bangalore",
    description:
      "Support verified campaigns or create your own cause to feed, educate, and care for 25 boys at Janaseva Ashrama.",
    url: `${SITE.url}/campaigns`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Community Campaigns for Janaseva Ashrama",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Community Campaigns · Janaseva Ashrama Bangalore",
    description: "Start or back a verified child welfare campaign with 80G tax benefit.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

export default async function CampaignsPage() {
  const campaigns = await getApprovedCampaigns();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE.url}/campaigns#webpage`,
        url: `${SITE.url}/campaigns`,
        name: "Community Fundraising Campaigns · Janaseva Ashrama Bangalore",
        description:
          "Start or support verified community fundraising campaigns for Janaseva Ashrama. Transparent allocation for child nourishment, education, and healthcare with 80G tax benefit.",
        dateModified: SITE_LAST_UPDATED_ISO,
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".speakable-summary"],
        },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: campaigns.map((c, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: c.title,
            url: `${SITE.url}/campaigns/${c.slug}`,
          })),
        },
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
            name: "Campaigns",
            item: `${SITE.url}/campaigns`,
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
      <Breadcrumbs items={[{ label: "Campaigns" }]} />
      <PageHero eyebrow="Community" title="Create an Impact" lead="Fundraise for an occasion that matters to you, with verified progress anyone can trust." />
      <CampaignsSection campaigns={campaigns} standalone />
      <section className="bg-sand px-5 py-10">
        <div className="mx-auto max-w-5xl">
          <AioAnswerCapsule
            id="campaigns-answer"
            tone="sand"
            eyebrow="Peer-to-Peer Fundraising · Direct 80G Accounting"
            question="How do birthday, memorial, and team fundraising campaigns work at Janaseva Ashrama?"
            answer={`Supporters create a goal-linked campaign (such as a ₹4,500 full-day Annadana drive or ₹19,200 annual schooling goal) reviewed by our Trust team before going live. Every rupee settles straight into ${SITE.legalName}'s Axis Bank account with verified live counters and individual Section 80G Form 10AC receipts for each contributor.`}
            primaryCta={{ label: "Donate Directly Today →", href: "/donate" }}
            secondaryCta={{ label: "View Statutory Certificates →", href: "/transparency" }}
          />
        </div>
      </section>
    </>
  );
}
