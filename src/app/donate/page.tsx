import type { Metadata } from "next";
import { Suspense } from "react";
import { MetaAdsDonateComponent } from "@/components/MetaAdsDonateComponent";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SevaComparisonTable } from "@/components/sxo/SevaComparisonTable";
import { TaxSavingsCalculator } from "@/components/sxo/TaxSavingsCalculator";
import { buildBrochureDigitalDocumentsJsonLd, DONOR_BROCHURES, SITE_LAST_UPDATED_ISO } from "@/lib/seo-schema";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Donate to Janaseva Ashrama Bangalore | 80G Tax Exemption",
  description:
    "Donate online to Janaseva Ashrama Bengaluru. ₹101 serves a hot meal; ₹2,500 feeds 25 boys. 50% Section 80G Form 10AC tax deduction with instant UPI receipt.",
  keywords: [
    "donate to orphanage bangalore",
    "janaseva ashrama donate",
    "annadana donation bangalore",
    "80g donation bangalore",
    "sponsor food orphanage bangalore",
    "children home donation bangalore",
    "turahalli orphanage donation",
  ],
  alternates: {
    canonical: `${SITE.url}/donate`,
  },
  openGraph: {
    title: "Donate to Janaseva Ashrama | 80G Tax Exemption | Bangalore",
    description:
      "Support 25 resident boys with nutritious daily meals, school education, and loving shelter. 100% verified allocation under JJ Act KA18CH0242 and 80G tax benefit.",
    url: `${SITE.url}/donate`,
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
    title: "Donate to Janaseva Ashrama Bangalore | 80G Tax Exemption",
    description: "Sponsor meals and education for 25 resident boys at Janaseva Ashrama Bangalore. ₹500 feeds a child for a week.",
    images: [`${SITE.url}/media/real-warm-milk-mugs.jpg`],
  },
};

export default function DonatePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE.url}/donate#webpage`,
        url: `${SITE.url}/donate`,
        name: "Donate to Janaseva Ashrama | 80G Tax Exemption | 25 Resident Boys Bangalore",
        description:
          "Direct online donation portal for Janaseva Ashrama, Bengaluru. 100% Tax Deductible under Section 80G Form 10AC. Instant digital receipts.",
        dateModified: SITE_LAST_UPDATED_ISO,
        inLanguage: "en-IN",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".speakable-summary"],
        },
        potentialAction: {
          "@type": "DonateAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE.url}/donate`,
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
        "@type": "HowTo",
        name: "How to Donate Online to Janaseva Ashrama with Instant 80G Tax Receipt",
        description:
          "Make a secure contribution via UPI, Cards, NetBanking, or Axis Bank NEFT/RTGS and get an instant digital Section 80G Form 10AC tax exemption receipt.",
        totalTime: "PT2M",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Choose Meal Seva or Child Support Amount",
            text: "Select from quick impact amounts starting at ₹11, ₹101 (Hot Lunch), ₹1,500 (Morning Breakfast), ₹2,500 (Festive Lunch for 25 Boys), or ₹4,500 (Full-Day Annadana).",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Enter Donor & Optional PAN Details",
            text: "Provide your name, mobile number, and optional PAN card number for 50% Section 80G Form 10AC tax deduction certification.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Pay via UPI, Card or Bank Transfer",
            text: "Complete payment via RBI-authorized Razorpay gateway or Axis Bank transfer (A/c: 913020019616990, IFSC: UTIB0000102) and download your instant 80G receipt.",
          },
        ],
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
            name: "Donate Online",
            item: `${SITE.url}/donate`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "How much does it cost to feed 25 children at Janaseva Ashrama and do donations get 80G tax benefit?",
            acceptedAnswer: {
              "@type": "Answer",
              text: `A hot satvik meal starts at ₹101, morning breakfast for all 25 boys costs ₹1,500, festive 25-boy lunch with sweet payasam is ₹2,500, and complete 24-hour 4-meal Annadana is ₹4,500. All online and Axis Bank transfers (${SITE.bankDetails.upiId}) qualify for 50% deduction under Form 10AC Section 80G.`,
            },
          },
        ],
      },
      ...buildBrochureDigitalDocumentsJsonLd(`${SITE.url}/donate`),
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
          Govt JJ Act KA18CH0242 · Section 80G Form 10AC
        </p>
        <h1 className="mt-2 font-display text-2xl sm:text-4xl font-black text-[#042825] tracking-tight">
          Donate Online to Janaseva Ashrama Bangalore
        </h1>
        <p className="speakable-summary mt-1.5 max-w-2xl mx-auto text-xs sm:text-sm text-teal-950/80 font-medium">
          Sponsor hot satvik Annadana meals, milk, and school kits for 25 resident boys in Turahalli with instant 80G tax receipts.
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
          id="donate-quick-answer"
          eyebrow="Donor Decision & Tax Deduction Summary"
          question="How much does it cost to feed 25 children at Janaseva Ashrama and do donations get 80G tax benefit?"
          answer={`A hot satvik meal starts at ₹101, morning breakfast for all 25 boys costs ₹1,500, festive 25-boy lunch with sweet payasam is ₹2,500, and complete 24-hour 4-meal Annadana is ₹4,500. All online and Axis Bank transfers (${SITE.bankDetails.upiId}) qualify for 50% deduction under Form 10AC Section 80G.`}
          primaryCta={{ label: "Book Birthday Video (₹700+) →", href: "/celebrate-birthday" }}
          secondaryCta={{ label: "Download Form 10AC & JJ Act PDFs →", href: "/transparency" }}
        />
        <SevaComparisonTable variant="sponsorship" />
        <TaxSavingsCalculator defaultAmount={2500} />

        {/* Downloadable WhatsApp Donor PDF Brochures */}
        <section
          id="donor-brochures"
          aria-labelledby="donor-brochures-heading"
          className="rounded-3xl bg-white p-6 sm:p-8 shadow-xs border border-teal-900/10"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <span className="inline-block rounded-full bg-amber-100 text-amber-900 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                Share With Family &amp; Office (PDF)
              </span>
              <h2 id="donor-brochures-heading" className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-[#042825]">
                Download Official 2026 Donor &amp; 80G Brochures
              </h2>
            </div>
            <span className="text-xs text-teal-950/70 font-medium">
              WhatsApp-ready PDF packs with pricing &amp; Axis Bank UPI details
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DONOR_BROCHURES.map((b) => (
              <a
                key={b.url}
                href={b.url}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-teal-900/15 bg-cream/50 p-4 hover:bg-cream hover:border-saffron transition flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block rounded-md bg-teal-900/10 px-2 py-0.5 text-[10px] font-bold uppercase text-teal-900">
                    {b.badge}
                  </span>
                  <h3 className="mt-2 font-display text-sm font-bold text-[#042825] group-hover:text-saffron-dark transition">
                    {b.title}
                  </h3>
                  <p className="mt-1 text-xs text-teal-950/70 leading-relaxed">{b.description}</p>
                </div>
                <span className="mt-3 text-xs font-bold text-teal-800 group-hover:text-saffron-dark">
                  Download PDF →
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
