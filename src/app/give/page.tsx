import type { Metadata } from "next";
import { Suspense } from "react";
import { MetaAdsDonateComponent } from "@/components/MetaAdsDonateComponent";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SevaComparisonTable } from "@/components/sxo/SevaComparisonTable";
import { TaxSavingsCalculator } from "@/components/sxo/TaxSavingsCalculator";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Quick Annadana Meals & Seva | Janaseva Ashrama Bangalore",
  description:
    "Sponsor breakfast (₹1,500), lunch (₹2,500), full-day Annadana (₹4,500), or milk from ₹11 for 25 boys in Bengaluru with 80G Form 10AC tax receipts.",
  keywords: [
    "donate to orphanage bangalore",
    "janaseva ashrama donate",
    "sponsor child food bangalore",
    "annadana donation bangalore",
    "80g donation bangalore",
    "children home donation bangalore",
  ],
  alternates: {
    canonical: `${SITE.url}/give`,
  },
  openGraph: {
    title: "Quick Annadana & Tier Seva | Janaseva Ashrama Bangalore",
    description:
      "Sponsor immediate daily meals, milk, school kits, and shelter for 25 resident boys in Bengaluru with instant Form 10AC Section 80G tax receipts.",
    url: `${SITE.url}/give`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/real-warm-milk-mugs.jpg`,
        width: 1200,
        height: 675,
        alt: "Janaseva Ashrama Resident Children Bangalore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Quick Annadana & Tier Seva | Janaseva Ashrama Bangalore",
    description:
      "Sponsor immediate meals from ₹11 to ₹4,500 for 25 resident boys in Bengaluru. Instant Form 10AC 80G tax receipt.",
    images: [`${SITE.url}/media/real-warm-milk-mugs.jpg`],
  },
};

export default function GivePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE.url}/give#webpage`,
        url: `${SITE.url}/give`,
        name: "Quick Annadana & Tier Seva · Support 25 Resident Boys | Janaseva Ashrama",
        description:
          "Quick Annadana meal and care sponsorship portal for 25 resident boys at Janaseva Ashrama, Bengaluru. 100% Tax Deductible under Section 80G Form 10AC.",
        inLanguage: "en-IN",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".speakable-summary"],
        },
        potentialAction: {
          "@type": "DonateAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE.url}/give`,
            inLanguage: "en-IN",
            actionPlatform: [
              "http://schema.org/DesktopWebPlatform",
              "http://schema.org/MobileWebPlatform",
            ],
          },
          recipient: {
            "@type": "NGO",
            name: SITE.name,
            legalName: SITE.legalName,
            url: SITE.url,
            taxID: SITE.pan,
            telephone: SITE.phoneIntl,
            identifier: [SITE.urn, SITE.jjActNumber, SITE.csrNumber, SITE.pan],
          },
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
            name: "Quick Giving",
            item: `${SITE.url}/give`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "What can my online donation sponsor for Janaseva Ashrama boys today?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Even ₹51 serves warm breakfast or ₹101 serves a full satvik lunch; ₹700 books a 25-boy personalized WhatsApp birthday song; ₹1,500 feeds all 25 boys breakfast; ₹4,500 covers all 4 meals for a full day. Every verified payment earns an instant Form 10AC Section 80G tax deduction receipt.",
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FBF7EE] via-[#F6EFE2] to-[#ECE2D0] py-4 sm:py-10 px-2.5 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="mx-auto max-w-5xl text-center mb-4 sm:mb-6 px-2">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-teal-900/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-900">
          Direct Kitchen &amp; Child Welfare Seva · 80G Exempt
        </p>
        <h1 className="mt-2 font-display text-2xl sm:text-4xl font-black text-[#042825] tracking-tight">
          Quick Annadana &amp; Tier Seva for 25 Resident Boys
        </h1>
        <p className="speakable-summary mt-1.5 max-w-2xl mx-auto text-xs sm:text-sm text-teal-950/80 font-medium">
          Choose direct daily meals, milk, or Vidya kits from ₹11 to ₹4,500 at Janaseva Ashrama Bengaluru with instant 80G receipt.
        </p>
      </header>
      <Suspense
        fallback={
          <div className="mx-auto max-w-md p-12 text-center text-teal-950 font-bold">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-teal-900 border-t-transparent" />
            <p className="mt-4 text-sm font-semibold">Loading donation portal...</p>
          </div>
        }
      >
        <MetaAdsDonateComponent />
      </Suspense>

      <div className="mx-auto max-w-5xl mt-10 space-y-8 pb-8">
        <AioAnswerCapsule
          id="give-quick-answer"
          eyebrow="Quick Donation & 80G Summary"
          question="What can my online donation sponsor for Janaseva Ashrama boys today?"
          answer={`Even ₹51 serves warm breakfast or ₹101 serves a full satvik lunch; ₹700 books a 25-boy personalized WhatsApp birthday song; ₹1,500 feeds all 25 boys breakfast; ₹4,500 covers all 4 meals for a full day. Every verified payment earns an instant Form 10AC Section 80G tax deduction receipt.`}
          primaryCta={{ label: "Book Birthday Blessing (₹700+) →", href: "/celebrate-birthday" }}
          secondaryCta={{ label: "Verify 80G & JJ Act →", href: "/transparency" }}
        />
        <SevaComparisonTable variant="sponsorship" />
        <TaxSavingsCalculator defaultAmount={2500} />
      </div>
    </div>
  );
}
