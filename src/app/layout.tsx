import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { PublicSiteChrome } from "@/components/PublicSiteChrome";
import { getImpactItems } from "@/lib/content";
import { PWARegister } from "@/components/PWARegister";
import { FAQ_ITEMS } from "@/lib/faq";
import { SITE } from "@/lib/site";
import { TrackingScripts } from "@/components/TrackingScripts";
import { LiveVisitorTracker } from "@/components/LiveVisitorTracker";
import { getMarketingConfig } from "@/lib/marketing-agent";

export const revalidate = 300;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Janaseva Ashrama: Orphanage in Bangalore | 80G Tax Exemption",
    template: "%s · Janaseva Ashrama Bangalore",
  },
  description:
    "Official website of Janaseva Ashrama, Bangalore. Supporting 25 resident boys with meals, education, and shelter. 80G tax exemption & JJ Act KA18CH0242 registered.",
  keywords: [
    "janaseva ashrama",
    "janaseva ashrama bangalore",
    "janaseva orphanage",
    "janaseva orphanage bangalore",
    "orphanage in bangalore",
    "orphanage near me bangalore",
    "children home in bangalore",
    "donate to orphanage bangalore",
    "donate meals orphanage bangalore",
    "annadana in bangalore",
    "80g tax exemption ngo bangalore",
    "celebrate birthday in orphanage bangalore",
    "sponsor child education bangalore",
    "turahalli orphanage",
    "subramanyapura children home",
    "uttarahalli ngo",
    "south bangalore orphanage",
    "verified ngo karnataka",
    "best ngo in bangalore",
    "child welfare ngo bangalore",
    "csr 1 registered ngo bangalore",
  ],
  authors: [{ name: SITE.legalName, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.legalName,
  applicationName: "Janaseva Ashrama",
  formatDetection: {
    telephone: true,
    address: true,
    email: true,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE.url,
    siteName: SITE.name,
    title: "Janaseva Ashrama: Orphanage in Bangalore | 80G Tax Exemption",
    description:
      "Caring for 25 resident children with daily nutritious meals, schooling, and shelter in Bengaluru. 100% direct allocation under JJ Act KA18CH0242 and 80G tax benefit.",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        secureUrl: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        type: "image/jpeg",
        alt: "Original Photo of Janaseva Ashrama Campus & Resident Children Bengaluru",
      },
      {
        url: `${SITE.url}/og-image.jpg`,
        secureUrl: `${SITE.url}/og-image.jpg`,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Janaseva Ashrama Children's Home Bangalore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Janaseva Ashrama: Bangalore Orphanage & Children's Home",
    description:
      "Support 25 resident boys at Janaseva Ashrama Bangalore. Sponsor hot meals, education kits, and birthday celebrations. 80G tax-exempt & JJ Act registered.",
    site: "@janasevaashrama",
    creator: "@janasevaashrama",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
  alternates: {
    canonical: SITE.url,
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "google40ecaabef6839658",
    other: {
      "facebook-domain-verification": "n1isx3zr9txq42ao1jv60szinn07pk",
    },
  },
  category: "Non-Profit Organization",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#06312f",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [catalog, marketingConfig] = await Promise.all([
    getImpactItems(),
    getMarketingConfig().catch(() => null),
  ]);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["NGO", "NonProfitOrganization"],
        "@id": `${SITE.url}/#organization`,
        name: SITE.name,
        legalName: SITE.legalName,
        alternateName: [
          "Janaseva Ashrama Charitable Trust",
          "Janaseva Orphanage",
          "Janaseva Children's Home Bangalore",
        ],
        description:
          "Janaseva Ashrama is a registered public charitable trust and residential home for orphaned and vulnerable children in Bengaluru (Bangalore), Karnataka. Child Care Institution registered under JJ Act 2015 (KA18CH0242), MCA CSR-1 approved (CSR00078800), and Form 10AC provisional 80G tax exemption.",
        url: SITE.url,
        logo: `${SITE.url}/logo/janaseva-logo.png`,
        image: [
          `${SITE.url}/media/hero-star-hearts.jpg`,
          `${SITE.url}/media/real-prayer-rows-wide.jpg`,
          `${SITE.url}/media/real-overhead-smiles-cluster.jpg`,
          `${SITE.url}/media/real-warm-milk-mugs.jpg`,
        ],
        email: SITE.email,
        telephone: SITE.phoneIntl,
        taxID: SITE.pan,
        identifier: [SITE.urn, SITE.jjActNumber, SITE.csrNumber, SITE.pan],
        foundingDate: "2013-04-02",
        foundingLocation: {
          "@type": "Place",
          name: "Bengaluru, Karnataka, India",
        },
        datePublished: "2013-04-02T00:00:00+05:30",
        dateModified: "2026-12-05T18:45:00+05:30",
        sameAs: [
          SITE.mapsUrl,
          SITE.mapsCidUrl,
          SITE.instagramUrl,
          SITE.facebookUrl,
          SITE.twitterUrl,
          SITE.linkedinUrl,
          "https://www.youtube.com/@janasevaashrama",
        ],
        hasMap: {
          "@type": "Map",
          url: SITE.mapsPlaceUrl,
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: SITE.mapsRating.ratingValue,
          reviewCount: SITE.mapsRating.reviewCount,
          bestRating: "5",
          worstRating: "1",
        },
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
        areaServed: [
          { "@type": "City", name: "Bengaluru" },
          { "@type": "State", name: "Karnataka" },
          { "@type": "Country", name: "India" },
        ],
        knowsAbout: [
          "How to sponsor meals at an orphanage in Bangalore",
          "Orphanage in Bangalore near me",
          "Children residential home Bangalore",
          "Annadana meal sponsorship Bangalore",
          "Celebrate birthday at orphanage in Bangalore",
          "80G tax exemption donation receipt Bangalore",
          "Child Care Institution Juvenile Justice Act Karnataka",
          "Turahalli Bangalore NGO",
          "South Bangalore charity donation",
          "Form 10AC Section 80G tax exemption URN AABTJ7431MF20231",
          "Juvenile Justice Act Form 28 Registration KA18CH0242",
        ],
        hasCredential: [
          {
            "@type": "GovernmentPermit",
            name: "Child Care Institution Registration under JJ Act 2015",
            identifier: SITE.jjActNumber,
            issuedBy: {
              "@type": "GovernmentOrganization",
              name: "Directorate of Child Protection, Government of Karnataka",
            },
            validThrough: "2030-03-26",
          },
          {
            "@type": "GovernmentPermit",
            name: "Section 80G Income Tax Exemption Order (Form 10AC)",
            identifier: SITE.urn,
            issuedBy: {
              "@type": "GovernmentOrganization",
              name: "Income Tax Department, Government of India",
            },
            validThrough: "2027-03-31",
          },
          {
            "@type": "GovernmentPermit",
            name: "MCA CSR-1 Registration for Corporate Social Responsibility",
            identifier: SITE.csrNumber,
            issuedBy: {
              "@type": "GovernmentOrganization",
              name: "Ministry of Corporate Affairs, Government of India",
            },
          },
        ],
        potentialAction: [
          {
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
              "@type": "Organization",
              name: SITE.name,
            },
          },
          {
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
              "@type": "Organization",
              name: SITE.name,
            },
          },
        ],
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
        "@type": ["Place", "ChildCare"],
        "@id": `${SITE.url}/#place`,
        name: `${SITE.name} Children's Home & Orphanage`,
        image: `${SITE.url}/media/hero-star-hearts.jpg`,
        hasMap: {
          "@type": "Map",
          url: SITE.mapsPlaceUrl,
        },
        sameAs: [SITE.mapsUrl, SITE.mapsCidUrl],
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: SITE.mapsRating.ratingValue,
          reviewCount: SITE.mapsRating.reviewCount,
          bestRating: "5",
          worstRating: "1",
        },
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
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
            opens: "10:00",
            closes: "18:00",
          },
        ],
        telephone: SITE.phoneIntl,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        url: SITE.url,
        name: SITE.name,
        alternateName: ["Janaseva Orphanage", "Janaseva Ashrama Bangalore"],
        image: `${SITE.url}/media/hero-star-hearts.jpg`,
        dateModified: "2026-12-01T18:00:00+05:30",
        publisher: { "@id": `${SITE.url}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE.url}/stories?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "WebPage",
        "@id": `${SITE.url}/#webpage`,
        url: SITE.url,
        name: "Janaseva Ashrama: Orphanage & Children's Home in Bangalore | 80G Tax Exemption",
        datePublished: "2013-04-02T00:00:00+05:30",
        dateModified: "2026-12-01T18:00:00+05:30",
        inLanguage: "en-IN",
        description:
          "Official website of Janaseva Ashrama, a registered children's home & orphanage in Bengaluru, Karnataka nurturing 25 resident boys with meals, shelter, education, and 80G tax exemption.",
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
        name: "Daily Annadana Prayers and Meals for 25 Boys at Janaseva Ashrama Bangalore",
        description:
          "Authentic video of 25 resident boys reciting daily prayers before receiving hot, nutritious Annadana meals at Janaseva Ashrama in Turahalli, Bengaluru.",
        thumbnailUrl: [
          `${SITE.url}/media/poster-desktop.webp?v=2`,
          `${SITE.url}/media/hero-star-hearts.jpg`,
          `${SITE.url}/media/real-warm-milk-mugs.jpg`,
        ],
        uploadDate: "2024-01-15T08:00:00+05:30",
        duration: "PT35S",
        contentUrl: `${SITE.url}/media/ashrama_video.mp4`,
        embedUrl: `${SITE.url}/#video`,
        transcript:
          "25 resident boys at Janaseva Ashrama in Turahalli, Bengaluru chanting sacred universal gratitude prayers together before enjoying wholesome hot Annadana meals.",
        publisher: { "@id": `${SITE.url}/#organization` },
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
    <html lang="en" className="overflow-x-hidden max-w-full">
      <head>
        {/* Meta Business Verification for Business ID 29314538551481728 (janasevaorphanage.org) */}
        <meta name="facebook-domain-verification" content="n1isx3zr9txq42ao1jv60szinn07pk" />

        {/* Classical Google thumbnail snippet image tag */}
        <link rel="image_src" href={`${SITE.url}/media/hero-star-hearts.jpg`} />

        {/* Geographic Meta Tags (GEO Local Optimization for Bengaluru) */}
        <meta name="geo.region" content="IN-KA" />
        <meta name="geo.placename" content="Bengaluru, Karnataka, India" />
        <meta name="geo.position" content={`${SITE.geo.latitude};${SITE.geo.longitude}`} />
        <meta name="ICBM" content={`${SITE.geo.latitude}, ${SITE.geo.longitude}`} />
        <meta name="place:location:latitude" content={String(SITE.geo.latitude)} />
        <meta name="place:location:longitude" content={String(SITE.geo.longitude)} />

        {/* Answer Engine Optimization (AEO / Dublin Core Semantic Entity Tags) */}
        <meta name="DC.title" content="Janaseva Ashrama" />
        <meta name="DC.creator" content="Janaseva Samruddi Education & Rural Development Society R" />
        <meta name="DC.subject" content="Orphanage in Bangalore, Child Care Institution, 80G Tax Exemption, Annadana, Children Home" />
        <meta name="DC.description" content="Registered Child Care Institution (KA18CH0242) and public charitable children's home in Bangalore supporting 25 boys." />
        <meta name="DC.identifier" content={SITE.url} />
        <meta name="DC.language" content="en-IN" />
        <meta name="coverage" content="Bengaluru, Karnataka, India" />
        <meta name="distribution" content="Global" />
        <meta name="rating" content="Safe For Kids" />
        <meta name="format-detection" content="telephone=yes" />
        <meta name="target" content="all" />
        <meta name="audience" content="all" />

        {/* Machine-Readable AI Discovery Links */}
        <link rel="author" href="/llms.txt" type="text/plain" />
        <link rel="help" href="/ai/faq.json" type="application/json" />
        <link rel="describedby" href="/ai/summary.json" type="application/json" />

        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
        <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <TrackingScripts
          metaPixelId={marketingConfig?.metaPixelId}
          googleAdsId={marketingConfig?.googleAdsId}
          googleAnalyticsId={marketingConfig?.googleAnalyticsId || process.env.NEXT_PUBLIC_GA4_ID}
          googleAdsConversionLabel={marketingConfig?.googleAdsConversionLabel}
          googleAdsCallLabel={marketingConfig?.googleAdsCallLabel}
          googleAdsDirectionsLabel={marketingConfig?.googleAdsDirectionsLabel}
          googleTagManagerId={marketingConfig?.googleTagManagerId}
        />
        <script
          id="seo-geo-aeo-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />
      </head>
      <body className="antialiased min-h-screen w-full max-w-full overflow-x-clip">
        <CartProvider catalog={catalog}>
          <PWARegister />
          <LiveVisitorTracker />
          <PublicSiteChrome>{children}</PublicSiteChrome>
        </CartProvider>
      </body>
    </html>
  );
}
