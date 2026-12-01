import type { Metadata } from "next";
import { Suspense } from "react";
import { MetaAdsDonateComponent } from "@/components/MetaAdsDonateComponent";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SevaComparisonTable } from "@/components/sxo/SevaComparisonTable";
import { TaxSavingsCalculator } from "@/components/sxo/TaxSavingsCalculator";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Support 25 Resident Boys | Janaseva Ashrama Bangalore | 80G Tax Exemption",
  description:
    "Direct donation for 25 orphaned boys at Janaseva Ashrama, Bengaluru. ₹500 feeds a child for a week. 100% Tax Deductible under Section 80G Form 10AC. Instant UPI & WhatsApp receipt.",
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
    title: "Support 25 Resident Boys | Janaseva Ashrama Bangalore",
    description:
      "₹500 feeds a child for a week. Wholesome hot satvik meals, school kits, and loving care for 25 orphaned boys in Bengaluru. 100% Tax Deductible under 80G.",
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
    title: "Support 25 Resident Boys | Janaseva Ashrama Bangalore",
    description:
      "₹500 feeds a child for a week. 100% Tax Exemption under Section 80G Form 10AC.",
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
        name: "Support 25 Resident Boys | Janaseva Ashrama Bangalore | 80G Tax Exemption",
        description:
          "Direct donation portal for 25 orphaned boys at Janaseva Ashrama, Bengaluru. ₹500 feeds a child for a week. 100% Tax Deductible under Section 80G Form 10AC.",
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
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FBF7EE] via-[#F6EFE2] to-[#ECE2D0] py-4 sm:py-10 px-2.5 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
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
