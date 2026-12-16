import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container, PageHero, Section } from "@/components/ui";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Documentary Stories & Journal · Janaseva Ashrama",
  description:
    "Grounded documentary storytelling from daily life at Janaseva Ashrama. Discover how nourishment, education, and community shape each day.",
  alternates: {
    canonical: `${SITE.url}/stories`,
  },
  openGraph: {
    title: "Documentary Stories & Journal · Janaseva Ashrama Bangalore",
    description: "Grounded documentary storytelling from daily life at Janaseva Ashrama.",
    url: `${SITE.url}/stories`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "article",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Stories from Janaseva Ashrama Bangalore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Stories & Journal · Janaseva Ashrama Bangalore",
    description: "Nourishment, education, and daily moments of 25 resident boys in Bangalore.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

const CHAPTERS = [
  {
    title: "The Morning Kitchen: Fueling 100 Days of Growth",
    category: "Nutrition & Care",
    readTime: "2 min read",
    image: "/media/real-warm-milk-mugs.jpg",
    glance: "Fresh vegetables, lentils, and warm breakfast prepared daily by 7:30 AM.",
    fullStory:
      "Every morning begins before dawn in the Ashrama kitchen. Fresh vegetables procured from local vendors, steaming pots of sambar, and hot idlis or upma ensure that no child heads to school on an empty stomach. Wholesome nutrition is not just food-it is the foundation of energy, focus, and emotional security.",
    impactSlug: "meal",
    impactName: "Meal Support (₹100/meal)",
  },
  {
    title: "Quiet Corners: The Evening Study Hour",
    category: "Education & Mentorship",
    readTime: "3 min read",
    image: "/media/real-study-mentorship.jpg",
    glance: "Daily 6:00 PM study tables where homework is tackled with volunteer tutors.",
    fullStory:
      "When the school bell rings and evening descends, the Ashrama dining hall transforms into a quiet study sanctuary. Volunteer tutors and resident mentors guide students through science equations, English reading, and mathematics. Having their own notebooks, textbooks, and encouragement gives these learners the confidence to excel.",
    impactSlug: "education",
    impactName: "Education Support (₹250/unit)",
  },
  {
    title: "Laughter on the Field: Childhood Protected",
    category: "Recreation & Play",
    readTime: "2 min read",
    image: "/media/real-ludo-indoor-games.jpg",
    glance: "Afternoons filled with cricket, carrom, drawing, and joyful games.",
    fullStory:
      "Childhood is sacred. Beyond academics, Janaseva Ashrama fiercely protects a child's right to run, play, and imagine. Weekend sports matches, arts and crafts sessions, and music workshops allow children to express themselves, form lifelong friendships, and simply be children without the burden of adult worries.",
    impactSlug: "activities",
    impactName: "Sports & Creative Learning (₹250/unit)",
  },
  {
    title: "Gentle Care: Health Checks & Preventive Care",
    category: "Health & Wellbeing",
    readTime: "2 min read",
    image: "/media/real-boys-family-blue.jpg",
    glance: "Periodic pediatric screenings, first-aid readiness, and dental hygiene.",
    fullStory:
      "Growing up healthy requires attentive care. Visiting doctors conduct routine health checks, track growth milestones, and ensure first-aid kits are fully stocked. When a child falls sick, resident caretakers provide warm broth, medicines, and the reassurance that they are cherished and safe.",
    impactSlug: "health",
    impactName: "Health Support (₹500/unit)",
  },
];

export default function StoriesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE.url}/stories#webpage`,
        url: `${SITE.url}/stories`,
        name: "Documentary Stories & Journal · Janaseva Ashrama",
        description:
          "Grounded documentary storytelling from daily life at Janaseva Ashrama in Bengaluru. Discover how nutrition, education, and loving care shape each day.",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", "h2", ".story-glance"],
        },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: CHAPTERS.map((ch, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: ch.title,
            description: ch.glance,
            image: `${SITE.url}${ch.image}`,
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
            name: "Stories & Journal",
            item: `${SITE.url}/stories`,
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
      <Breadcrumbs items={[{ label: "Stories & Journal" }]} />
      <PageHero
        eyebrow="Documentary Journal"
        title="Stories from Janaseva"
        lead="Grounded, dignified glimpses into daily life. Understand how your support translates directly into warmth, education, and hope."
      />

      <Section tone="cream" className="py-12">
        <Container className="max-w-6xl">
          {/* Child Safeguarding & Dignity First */}
          <div className="mb-8 rounded-2xl bg-teal-900/10 p-4 border border-teal-900/15 text-xs text-teal-950/80 flex items-start gap-3">
            <svg className="h-5 w-5 text-teal-800 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <div>
              <strong>Child Safeguarding & Dignity First:</strong> We never display children as objects of pity or distress. Our documentary stories respect the dignity, privacy, and identity of all residents.
            </div>
          </div>

          {/* Featured Pillar Guides */}
          <div className="mb-10 grid gap-6 md:grid-cols-3">
            <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-950 via-[#042825] to-[#0A4D46] p-6 sm:p-7 text-white shadow-md border border-emerald-800 flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 bg-amber-400 text-stone-900 text-xs font-bold rounded-full mb-3 uppercase tracking-wider">
                  Comprehensive 2026 Donor Guide
                </span>
                <h2 className="text-xl font-serif font-bold mb-2">
                  How to Sponsor Meals (Annadana) &amp; Donate to Orphanages in Bangalore
                </h2>
                <p className="text-stone-300 text-xs sm:text-sm mb-4 leading-relaxed">
                  Verified guidance covering Karnataka JJ Act licensing (KA18CH0242), Form 10AC Section 80G exemptions, meal costs, and celebration visits.
                </p>
              </div>
              <Link
                href="/stories/sponsor-meals-orphanage-bangalore-guide"
                className="self-start inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-stone-900 text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl transition shadow"
              >
                Read Complete Guide &rarr;
              </Link>
            </div>

            <div className="overflow-hidden rounded-3xl bg-white p-6 sm:p-7 text-[#042825] shadow-sm ring-1 ring-teal-900/10 flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-900 text-xs font-bold rounded-full mb-3 uppercase tracking-wider">
                  Tax &amp; 80G Reference
                </span>
                <h2 className="text-xl font-serif font-bold mb-2">
                  Section 80G Tax Rules for Charity Donations in India
                </h2>
                <p className="text-stone-600 text-xs sm:text-sm mb-4 leading-relaxed">
                  Understand Old vs New Regime eligibility, the ₹2,000 cash cap, Form 10AC, Form 10BE, and worked rupee tax-saving examples before filing Schedule 80G.
                </p>
              </div>
              <Link
                href="/stories/section-80g-tax-rules-charity-donations-india"
                className="self-start inline-flex items-center gap-2 bg-[#042825] hover:bg-teal-900 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl transition shadow"
              >
                Read Tax Rules &rarr;
              </Link>
            </div>

            <div className="overflow-hidden rounded-3xl bg-white p-6 sm:p-7 text-[#042825] shadow-sm ring-1 ring-teal-900/10 flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 bg-amber-100 text-amber-900 text-xs font-bold rounded-full mb-3 uppercase tracking-wider">
                  Corporate CSR &amp; Section 135
                </span>
                <h2 className="text-xl font-serif font-bold mb-2">
                  Corporate CSR Partnerships With Verified Bangalore NGOs
                </h2>
                <p className="text-stone-600 text-xs sm:text-sm mb-4 leading-relaxed">
                  How companies verify MCA Form CSR-1, Schedule VII nutrition/schooling grants, Karnataka JJ Act Form 28 safeguarding, and Form CSR-2 audit proof.
                </p>
              </div>
              <Link
                href="/stories/corporate-csr-partnerships-bangalore-ngos"
                className="self-start inline-flex items-center gap-2 bg-[#042825] hover:bg-teal-900 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl transition shadow"
              >
                Read CSR Rules &rarr;
              </Link>
            </div>
          </div>

          {/* Chapters List */}
          <div className="space-y-10">
            {CHAPTERS.map((ch, idx) => (
              <article
                key={ch.title}
                className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-teal-900/10 grid md:grid-cols-2 gap-0 transition hover:shadow-md"
              >
                {/* Visual */}
                <div className={`relative h-64 md:h-full min-h-[260px] bg-teal-900 ${idx % 2 === 1 ? "md:order-2" : ""}`}>
                  <Image
                    src={ch.image}
                    alt={ch.title}
                    fill
                    className="object-cover opacity-90"
                    sizes="(max-width: 768px) 100vw, 500px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-teal-950/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="inline-block rounded-xl bg-black/50 px-3 py-1 text-xs font-semibold backdrop-blur">
                      {ch.category}
                    </span>
                  </div>
                </div>

                {/* Narrative */}
                <div className="p-6 md:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-teal-900/50 mb-2">
                      <span>Chapter {idx + 1}</span>
                      <span>{ch.readTime}</span>
                    </div>

                    <h2 className="font-display text-xl sm:text-2xl font-bold text-teal-900 leading-snug">
                      {ch.title}
                    </h2>

                    {/* Quick Glance for Rapid Mobile Readers */}
                    <div className="story-glance mt-3 rounded-xl bg-sand/70 p-3 text-xs font-semibold text-teal-900">
                      <strong>Quick Glance:</strong> {ch.glance}
                    </div>

                    <p className="mt-3 text-sm text-teal-950/75 leading-relaxed">
                      {ch.fullStory}
                    </p>
                  </div>

                  {/* Direct Impact Action */}
                  <div className="mt-6 pt-4 border-t border-teal-900/10 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-teal-900/60">
                      Supports: <strong className="text-teal-900">{ch.impactName}</strong>
                    </span>
                    <Link
                      href={`/impact/${ch.impactSlug}`}
                      className="focus-ring inline-block rounded-xl bg-saffron px-5 py-2 text-xs font-bold text-white shadow hover:bg-saffron-dark transition"
                    >
                      SUPPORT THIS NEED →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Bottom Journey Callout */}
          <div className="mt-16 text-center rounded-3xl bg-teal-900 p-8 text-white shadow-lg">
            <h2 className="font-display text-2xl font-bold text-white">
              Every Day Matters at Janaseva Ashrama
            </h2>
            <p className="mt-2 text-sm text-teal-100/80 max-w-xl mx-auto">
              Behind every meal served, every schoolbook opened, and every smile shared is a community of people who decided to stand with these children.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/impact"
                className="rounded-xl bg-saffron px-7 py-3 text-sm font-bold text-white shadow-md hover:bg-saffron-dark transition"
              >
                BROWSE TODAY&apos;S NEEDS
              </Link>
              <Link
                href="/make-a-day-matter"
                className="rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
              >
                MAKE A DAY MATTER
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
