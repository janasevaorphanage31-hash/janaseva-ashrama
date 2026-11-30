import type { Metadata } from "next";
import { Suspense } from "react";
import { MetaAdsDonateComponent } from "@/components/MetaAdsDonateComponent";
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
        url: `${SITE.url}/media/annadana-hall-hd.jpg`,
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
    images: [`${SITE.url}/media/annadana-hall-hd.jpg`],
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
    </div>
  );
}
