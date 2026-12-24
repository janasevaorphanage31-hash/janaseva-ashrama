import type { Metadata } from "next";
import { Suspense } from "react";
import { MetaAdsDonateComponent } from "@/components/MetaAdsDonateComponent";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SevaComparisonTable } from "@/components/sxo/SevaComparisonTable";
import { TaxSavingsCalculator } from "@/components/sxo/TaxSavingsCalculator";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Quick Shagun & Instant Micro-Seva (₹11+) | Janaseva Ashrama",
  description:
    "Give auspicious daily Shagun starting ₹11 cow milk, ₹21 fruit, ₹51 breakfast, or ₹101 lunch for 25 boys in Bengaluru via 1-tap UPI & 80G receipt.",
  keywords: [
    "shagun micro giving bangalore",
    "₹11 milk donation orphanage",
    "₹101 meal donation bangalore",
    "upi autopay charity bangalore",
    "instant upi seva janaseva ashrama",
  ],
  alternates: {
    canonical: `${SITE.url}/give`,
  },
  openGraph: {
    title: "Quick Shagun & Micro-Seva (₹11–₹501) | Janaseva Ashrama",
    description:
      "Immediate 1-tap micro-seva from ₹11 cow milk to ₹101 hot lunch and ₹251 Vidya kits for 25 resident boys in Bengaluru with 80G Form 10AC receipts.",
    url: `${SITE.url}/give`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/real-milk-banana-boy.jpg`,
        width: 1200,
        height: 675,
        alt: "Morning Cow Milk & Fruit Seva for Boys at Janaseva Ashrama",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Quick Shagun & Micro-Seva (₹11+) | Janaseva Ashrama",
    description:
      "Give ₹11 cow milk, ₹51 breakfast, or ₹101 hot lunch via 1-tap UPI for 25 resident boys in Bengaluru.",
    images: [`${SITE.url}/media/real-milk-banana-boy.jpg`],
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
            name: "Can I make a quick ₹11, ₹51, or ₹101 micro-donation or UPI AutoPay pledge?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Choose sacred Shagun amounts like ₹11 (morning cow milk), ₹21 (fresh orchard fruit), ₹51 (hot breakfast), ₹101 (full satvik lunch), or ₹251 (school Vidya kit) one-time or via pause-anytime UPI AutoPay with instant Form 10AC Section 80G receipts.",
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
          Sacred Shagun &amp; Instant Micro-Seva · ₹11 Upwards
        </p>
        <h1 className="mt-2 font-display text-2xl sm:text-4xl font-black text-[#042825] tracking-tight">
          Quick Shagun &amp; 1-Tap Micro-Seva (₹11–₹501)
        </h1>
        <p className="speakable-summary mt-1.5 max-w-2xl mx-auto text-xs sm:text-sm text-teal-950/80 font-medium">
          Share sacred everyday blessings from ₹11 cow milk to ₹101 hot lunch or set a pause-anytime UPI AutoPay for 25 boys in Turahalli.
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
          eyebrow="Micro-Giving & Nitya Seva Summary"
          question="Can I give small daily Shagun amounts like ₹11, ₹51, or ₹101 via UPI?"
          answer={`Yes. Every small act adds up for our 25 boys in Turahalli: ₹11 buys fresh morning cow milk, ₹51 serves idli breakfast, ₹101 feeds a hot satvik lunch, and ₹251 funds school notebooks. Looking to sponsor full-day 25-boy meals (₹2,500–₹4,500)? Use our main Annadana portal with full 80G Form 10AC tax receipts.`}
          primaryCta={{ label: "Sponsor Full 25-Boy Meals →", href: "/donate" }}
          secondaryCta={{ label: "Book Birthday Video (₹700) →", href: "/celebrate-birthday" }}
        />
        <SevaComparisonTable variant="sponsorship" />
        <TaxSavingsCalculator defaultAmount={501} />
      </div>
    </div>
  );
}
