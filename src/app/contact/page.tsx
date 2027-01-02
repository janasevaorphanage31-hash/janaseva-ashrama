import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { ContactSection } from "@/components/sections/ContactSection";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SITE_LAST_UPDATED_ISO } from "@/lib/seo-schema";
import { getSiteContentMap } from "@/lib/site-content";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Janaseva Ashrama · +91 99803 59595 (10 AM–6 PM)",
  description:
    "Call/WhatsApp +91 99803 59595 or visit Turahalli, South Bengaluru (Daily 10 AM–6 PM). Book Annadana meals, birthdays & get instant 80G.",
  alternates: {
    canonical: `${SITE.url}/contact`,
  },
  openGraph: {
    title: "Contact Janaseva Ashrama · +91 99803 59595 (10 AM–6 PM)",
    description:
      "Call or WhatsApp +91 99803 59595 to visit our Turahalli, Bengaluru campus, dedicate meals, or get instant 80G receipts.",
    url: `${SITE.url}/contact`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Contact Janaseva Ashrama Bangalore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Janaseva Ashrama · +91 99803 59595",
    description: "Call/WhatsApp +91 99803 59595 or visit Turahalli, Bengaluru (10 AM–6 PM daily).",
    images: [`${SITE.url}/og-image.jpg`],
  },
};

export default async function ContactPage() {
  const siteContent = await getSiteContentMap();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `${SITE.url}/contact#webpage`,
        url: `${SITE.url}/contact`,
        name: "Contact Us · Janaseva Ashrama Bangalore",
        description:
          "Official contact channels, visiting hours, telephone, WhatsApp, and Google Maps directions for Janaseva Ashrama in Turahalli, Bengaluru.",
        dateModified: SITE_LAST_UPDATED_ISO,
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".speakable-summary"],
        },
        mainEntity: {
          "@type": "NGO",
          name: SITE.name,
          legalName: SITE.legalName,
          url: SITE.url,
          telephone: SITE.phoneIntl,
          email: SITE.email,
          hasMap: {
            "@type": "Map",
            url: SITE.mapsPlaceUrl,
          },
          sameAs: [
            SITE.mapsUrl,
            SITE.mapsCidUrl,
            SITE.instagramUrl,
            SITE.facebookUrl,
            SITE.youtubeUrl,
          ],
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
          contactPoint: [
            {
              "@type": "ContactPoint",
              telephone: SITE.phoneIntl,
              contactType: "customer support and donations",
              areaServed: "IN",
              availableLanguage: ["English", "Kannada", "Hindi"],
            },
          ],
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs items={[{ label: "Contact Us" }]} />
      <PageHero eyebrow="Contact" title="Reach Janaseva" lead="Call, message or write - we will get back to you." />
      <ContactSection content={siteContent} />
      <section className="bg-sand px-5 py-10">
        <div className="mx-auto max-w-5xl">
          <AioAnswerCapsule
            id="contact-visit-answer"
            tone="sand"
            eyebrow="Turahalli Location, Timings & Phone Verification"
            question="What is the verified address, phone number, and Metro route to visit Janaseva Ashrama?"
            answer={`Janaseva Ashrama is at ${SITE.address} (Plus Code ${SITE.mapsPlusCode}). Helpline & WhatsApp: +91 ${SITE.phone}; Email: ${SITE.email}. Open daily 10:00 AM–6:00 PM IST (3.5 km from Thalaghattapura Green Line Metro, near Turahalli Govt Primary School).`}
            primaryCta={{ label: "Donate Online With 80G →", href: "/donate" }}
            secondaryCta={{ label: "See 28 Locality Routes →", href: "/orphanage-bangalore" }}
          />
        </div>
      </section>
    </>
  );
}
