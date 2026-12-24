import type { Metadata } from "next";
import { Container, PageHero, Section } from "@/components/ui";
import { CelebrateBirthdayClient } from "@/components/CelebrateBirthdayClient";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SevaComparisonTable } from "@/components/sxo/SevaComparisonTable";
import { TaxSavingsCalculator } from "@/components/sxo/TaxSavingsCalculator";
import { SITE } from "@/lib/site";
import {
  buildBrochureDigitalDocumentsJsonLd,
  buildWishVideoObjectsJsonLd,
  OFFER_PRICE_VALID_UNTIL,
  OFFER_VALID_FROM,
  SITE_LAST_UPDATED_ISO,
} from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "Celebrate Birthday at Orphanage Bangalore | Janaseva Ashrama",
  description:
    "Celebrate your birthday with 25 boys at Janaseva Ashrama, Turahalli, Bengaluru. Sponsor a feast or birthday song video with Form 10AC 80G tax benefit.",
  keywords: [
    "celebrate birthday at orphanage bangalore",
    "birthday celebration in anathashrama bangalore",
    "birthday celebration with orphanage children near me",
    "orphanage visit for birthday bangalore",
    "sponsor food on birthday bangalore",
    "janaseva ashrama birthday celebration",
    "birthday feast donation bangalore",
    "orphanage birthday meal cost bangalore",
    "ngo birthday celebration bangalore subramanyapura",
  ],
  alternates: {
    canonical: `${SITE.url}/celebrate-birthday`,
  },
  openGraph: {
    title: "Celebrate Birthday with 25 Children at Janaseva Ashrama Bangalore",
    description:
      "A birthday party lasts an evening. Feeding 25 children creates warmth that lasts a lifetime. Sponsor a feast or book an in-person visit slot today.",
    url: `${SITE.url}/celebrate-birthday`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Celebrate Birthday with Children at Janaseva Ashrama Bangalore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Celebrate Birthday at Janaseva Ashrama Bangalore",
    description: "Sponsor a feast or book a birthday visit with 25 resident boys in Bangalore.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

const BIRTHDAY_FAQS = [
  {
    q: "Can I visit Janaseva Ashrama to celebrate my birthday in person?",
    a: "Yes! We warmly welcome donors and their families to visit Janaseva Ashrama in Turahalli, Subramanyapura, Bangalore. You can cut a cake with the children, share sweets or snacks, and serve meals directly in our dining hall. Please coordinate with us 24 to 48 hours in advance so our staff can prepare the schedule without overlapping multiple celebrations.",
  },
  {
    q: "Can we bring a birthday cake from outside?",
    a: "Yes. Fresh, commercially prepared eggless cakes or traditional bakery cakes from verified bakeries are welcomed. You may also bring fresh seasonal fruits (such as apples, bananas, or mangoes) or sweets from recognized sweet shops.",
  },
  {
    q: "How many children live at Janaseva Ashrama?",
    a: "Janaseva Ashrama is an orphanage currently home to 25 resident children who are provided with full-time shelter, nutritious daily meals, primary and secondary school education, healthcare, and emotional mentorship.",
  },
  {
    q: "How much does it cost to sponsor a birthday meal for all children?",
    a: "A personalized WhatsApp Video Song Blessing with 25 boys singing your name and chanting Vedic Ayu Suktam shlokas is ₹700. A fresh 1kg eggless bakery cake cutting with song blessing for all 25 boys is ₹1,500. Sponsoring complete school stationery kits (Vidya Daan) for all 25 boys is ₹2,100. Evening snacks with fresh apple & banana baskets and warm badam milk is ₹2,501. A royal Special Non-Veg Feast with chicken biryani, kababs, and boiled eggs for all 25 boys is ₹7,500. Complete 24-hour Birthday Annadana covering all 3 meals, fruits, cake, and a framed honor certificate is ₹7,501.",
  },
  {
    q: "What are the recommended visiting slots for birthday celebrations?",
    a: "We offer two convenient visiting slots daily: Morning Slot (11:30 AM to 1:00 PM) for lunchtime celebrations, and Evening Slot (4:30 PM to 8:00 PM) for evening cake cutting, playtime snacks, games, and celebration.",
  },
  {
    q: "Will I get an 80G tax exemption receipt for sponsoring a birthday feast?",
    a: "Yes. All contributions made to Janaseva Ashrama Charitable Trust are eligible for 50% tax deduction under Section 80G of the Income Tax Act (Provisional Approval Form 10AC). An official receipt is issued immediately upon online confirmation.",
  },
  {
    q: "Can I bring gifts, storybooks, or school stationery instead of cooked food?",
    a: "Absolutely. Along with or in place of food, donors frequently gift notebooks, drawing books, crayons, geometry boxes, storybooks in English and Kannada, or indoor games like carrom boards and chess sets. Please call us in advance to check current requirements.",
  },
  {
    q: "What are the rules regarding taking photos or videos during birthday visits?",
    a: "Janaseva Ashrama maintains strict child safeguarding standards. You and your family may take dignified, heartwarming group photos cutting cake and serving meals for your personal album or social media. However, filming individual children for sensational, commercial, or intrusive content is strictly prohibited to protect their self-respect and dignity.",
  },
];

import { getSiteContentMap } from "@/lib/site-content";

export default async function CelebrateBirthdayPage() {
  const siteContent = await getSiteContentMap();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE.url}/celebrate-birthday#webpage`,
        url: `${SITE.url}/celebrate-birthday`,
        name: "Celebrate Birthday at Orphanage in Bangalore · Janaseva Ashrama",
        dateModified: SITE_LAST_UPDATED_ISO,
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".speakable-summary", ".birthday-answer-summary"],
        },
      },
      {
        "@type": "NGO",
        "@id": `${SITE.url}/#ngo`,
        name: SITE.name,
        legalName: SITE.legalName,
        url: SITE.url,
        telephone: SITE.phoneIntl,
        email: SITE.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: "#27, Gundu Thopu Turahalli, Near Govt School, Jayanagar housing Society Layout, Subramanyapura",
          addressLocality: "Bengaluru",
          addressRegion: "Karnataka",
          postalCode: "560061",
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: SITE.geo.latitude,
          longitude: SITE.geo.longitude,
        },
      },
      {
        "@type": "Service",
        name: "Birthday Feast Sponsorship & Celebration Visits",
        provider: { "@id": `${SITE.url}/#ngo` },
        description:
          "Sponsor wholesome festive meals and organize heartwarming in-person birthday celebration visits for 25 children at Janaseva Ashrama Bangalore.",
        areaServed: {
          "@type": "City",
          name: "Bengaluru",
        },
        offers: [
          {
            "@type": "Offer",
            name: "WhatsApp Video Song & Ayu Suktam Blessing",
            price: "700",
            priceCurrency: "INR",
            validFrom: OFFER_VALID_FROM,
            priceValidUntil: OFFER_PRICE_VALID_UNTIL,
            availability: "https://schema.org/InStock",
            url: `${SITE.url}/celebrate-birthday`,
          },
          {
            "@type": "Offer",
            name: "Birthday Cake Cutting & Singing Blessing",
            price: "1500",
            priceCurrency: "INR",
            validFrom: OFFER_VALID_FROM,
            priceValidUntil: OFFER_PRICE_VALID_UNTIL,
            availability: "https://schema.org/InStock",
            url: `${SITE.url}/celebrate-birthday`,
          },
          {
            "@type": "Offer",
            name: "Birthday Vidya Daan (School Kits Gift)",
            price: "2100",
            priceCurrency: "INR",
            validFrom: OFFER_VALID_FROM,
            priceValidUntil: OFFER_PRICE_VALID_UNTIL,
            availability: "https://schema.org/InStock",
            url: `${SITE.url}/celebrate-birthday`,
          },
          {
            "@type": "Offer",
            name: "Evening Snacks, Fruit Baskets & Badam Milk",
            price: "2501",
            priceCurrency: "INR",
            validFrom: OFFER_VALID_FROM,
            priceValidUntil: OFFER_PRICE_VALID_UNTIL,
            availability: "https://schema.org/InStock",
            url: `${SITE.url}/celebrate-birthday`,
          },
          {
            "@type": "Offer",
            name: "Special Non-Veg Feast (Chicken Biryani, Kabab & Egg)",
            price: "7500",
            priceCurrency: "INR",
            validFrom: OFFER_VALID_FROM,
            priceValidUntil: OFFER_PRICE_VALID_UNTIL,
            availability: "https://schema.org/InStock",
            url: `${SITE.url}/celebrate-birthday`,
          },
          {
            "@type": "Offer",
            name: "Complete 24-Hour Birthday Annadana Sponsorship",
            price: "7501",
            priceCurrency: "INR",
            validFrom: OFFER_VALID_FROM,
            priceValidUntil: OFFER_PRICE_VALID_UNTIL,
            availability: "https://schema.org/InStock",
            url: `${SITE.url}/celebrate-birthday`,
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
            name: "Celebrate Birthday",
            item: `${SITE.url}/celebrate-birthday`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: BIRTHDAY_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
      ...buildWishVideoObjectsJsonLd(
        siteContent.wishVideos,
        `${SITE.url}/celebrate-birthday`,
        `${SITE.url}/celebrate-birthday#webpage`
      ),
      ...buildBrochureDigitalDocumentsJsonLd(`${SITE.url}/celebrate-birthday`),
    ],
  };

  return (
    <>
      <Breadcrumbs items={[{ label: "Celebrate Birthday" }]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageHero
        eyebrow="Trending in Bengaluru"
        title="Celebrate Your Birthday with Purpose"
        lead="Make your special day unforgettable by feeding 25 resident children at Janaseva Ashrama. Sponsor a freshly cooked feast online or visit our Bengaluru campus in Turahalli, Subramanyapura to celebrate in person."
      />

      <Section tone="cream" className="py-12 md:py-16">
        <Container className="max-w-6xl space-y-10">
          <AioAnswerCapsule
            id="birthday-quick-answer"
            eyebrow="Birthday Celebration at Orphanage · Bengaluru 560061"
            question="How much does it cost to celebrate a birthday with 25 children at Janaseva Ashrama?"
            answer={`Packages start at ₹700 for a Personalized WhatsApp Birthday Song & Ayu Suktam blessing video held by all 25 boys (delivered within 3 hours). In-person or remote options include 1kg Eggless Cake & Song (₹1,500), Vidya Daan School Kits (₹2,100), Badam Milk & Fruit Party (₹2,501), Non-Veg Dum Biryani Feast (₹7,500), and Complete 24-Hour Birthday Seva (₹7,501) with 80G receipts.`}
            primaryCta={{ label: "Choose Package Below ↓", href: "#packages" }}
            secondaryCta={{ label: "Download Birthday Brochure PDF →", href: "/brochures/Janaseva-Birthday-Celebration-Brochure.pdf" }}
          />
          <div className="rounded-2xl bg-white px-5 py-4 border border-teal-900/10 shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#042825]">
                Planning a family birthday visit? Share our 1-page WhatsApp PDF rate card:
              </p>
              <p className="text-[11px] text-teal-950/70">
                Includes ₹700 WhatsApp video song, ₹1,500 cake cutting, ₹2,100 Vidya kits, ₹2,501 party &amp; ₹7,501 full-day Annadana.
              </p>
            </div>
            <a
              href="/brochures/Janaseva-Birthday-Celebration-Brochure.pdf"
              download
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-[#042825] px-4 py-2 text-xs font-bold text-amber-300 hover:bg-teal-950 transition shrink-0"
            >
              📥 Download Birthday Brochure PDF
            </a>
          </div>
          <div id="packages">
            <CelebrateBirthdayClient content={siteContent} wishVideos={siteContent.wishVideos} />
          </div>
          <SevaComparisonTable variant="birthday" id="birthday-comparison-table" />
          <TaxSavingsCalculator defaultAmount={1500} />

          {/* Deep SEO / AEO Answer Engine FAQ Section */}
          <div className="mt-16 rounded-3xl bg-white p-6 sm:p-10 shadow-sm ring-1 ring-teal-900/10">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="rounded-md bg-teal-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-900">
                Frequently Asked Questions
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-teal-900 sm:text-3xl">
                Everything You Need to Know About Birthday Celebrations
              </h2>
              <p className="birthday-answer-summary mt-2 text-xs sm:text-sm text-teal-950/70">
                Clear, transparent answers to help you plan a joyful, hassle-free birthday visit to Janaseva Ashrama.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {BIRTHDAY_FAQS.map((faq) => (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-cream/50 p-5 border border-teal-900/10 flex flex-col justify-between"
                >
                  <h3 className="font-display text-sm font-bold text-teal-900 leading-snug">
                    {faq.q}
                  </h3>
                  <p className="mt-2 text-xs text-teal-950/75 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
