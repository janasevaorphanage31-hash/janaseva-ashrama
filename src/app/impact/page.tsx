import type { Metadata } from "next";
import { ImpactCart } from "@/components/ImpactCart";
import { DonationFAQ } from "@/components/DonationFAQ";
import { Container, PageHero, Section } from "@/components/ui";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SevaComparisonTable } from "@/components/sxo/SevaComparisonTable";
import { TaxSavingsCalculator } from "@/components/sxo/TaxSavingsCalculator";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Direct Giving & Impact Areas · Janaseva Ashrama Bangalore",
  description:
    "Select essential meal kits, nutritious milk, school books, or medical support for 25 resident boys at Janaseva Ashrama. Form 10AC 80G tax benefit.",
  alternates: {
    canonical: `${SITE.url}/impact`,
  },
  openGraph: {
    title: "Direct Giving & Impact Areas · Janaseva Ashrama Bangalore",
    description:
      "Sponsor essential meal kits, nutritious milk, books, and healthcare for 25 resident boys in Bengaluru with 80G tax benefit.",
    url: `${SITE.url}/impact`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Janaseva Ashrama Impact Areas Bangalore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Direct Giving & Impact Areas · Janaseva Ashrama Bangalore",
    description: "Sponsor meals and education for 25 resident boys in Bangalore.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

import { FAQ_ITEMS } from "@/lib/faq";

export default function ImpactPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE.url}/impact#webpage`,
        url: `${SITE.url}/impact`,
        name: "Direct Giving & Impact Areas · Janaseva Ashrama Bangalore",
        description:
          "Select essential meal kits, nutritious milk, school books, or medical support for 25 resident boys at Janaseva Ashrama. Form 10AC 80G tax benefit.",
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE.url}/impact#faq`,
        mainEntity: FAQ_ITEMS.slice(0, 8).map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs items={[{ label: "Direct Impact" }]} />
      <PageHero eyebrow="Your Impact" title="Choose what you want to make possible." lead="Build your contribution from current impact areas, review the total, then continue to secure checkout." />
      <ImpactCart page />
      <Section tone="sand" className="py-10">
        <Container className="space-y-8">
          <AioAnswerCapsule
            id="impact-summary"
            tone="sand"
            eyebrow="Direct Child-Care Basket Summary"
            question="How does the Janaseva Ashrama direct-needs sponsorship model allocate funds?"
            answer={`Every item in your giving basket—whether ₹100 meals, ₹250 school kits, ₹300 hygiene essentials, or ₹500 healthcare support—goes 100% directly toward the 25 boys aged 7–18 at ${SITE.locality}, Bengaluru. Every verified order issues an instant Form 10AC Section 80G tax receipt.`}
            primaryCta={{ label: "Sponsor Via Quick Seva →", href: "/donate" }}
            secondaryCta={{ label: "Verify Certificates →", href: "/transparency" }}
          />
          <SevaComparisonTable variant="sponsorship" />
          <TaxSavingsCalculator defaultAmount={1500} />
        </Container>
      </Section>
      <section className="bg-cream px-5 pb-16 pt-10"><Container><DonationFAQ /></Container></section>
    </>
  );
}
