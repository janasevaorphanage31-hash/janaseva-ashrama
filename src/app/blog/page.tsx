import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section } from "@/components/ui";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog & Donor Insights · Janaseva Ashrama Bangalore",
  description:
    "Donor guides and impact reports on child welfare, 80G tax benefits, Annadana meal sponsorship & transparency at Janaseva Ashrama Bengaluru.",
  alternates: {
    canonical: `${SITE.url}/blog`,
  },
  openGraph: {
    title: "Blog & Donor Insights · Janaseva Ashrama",
    description: "Insights into child welfare, 80G tax exemptions, and meal sponsorship in Bangalore.",
    url: `${SITE.url}/blog`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Janaseva Ashrama Blog & Donor Guides Bengaluru",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog & Donor Insights · Janaseva Ashrama Bangalore",
    description: "Verified guides on Section 80G tax exemptions, Annadana meals, and CSR in Bangalore.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

export default function BlogIndexPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${SITE.url}/blog#blog`,
        name: "Janaseva Ashrama Blog & Donor Guides",
        description:
          "Authoritative articles, donor guides, and community impact reports on child care, 80G tax benefits, Annadana meal sponsorship, and charity transparency in Bengaluru.",
        url: `${SITE.url}/blog`,
        publisher: {
          "@type": "NGO",
          name: SITE.name,
          legalName: SITE.legalName,
          url: SITE.url,
          logo: `${SITE.url}/logo/janaseva-logo.png`,
        },
        blogPost: [
          {
            "@type": "BlogPosting",
            headline: "Corporate CSR Partnerships With Verified Bangalore NGOs",
            url: `${SITE.url}/stories/corporate-csr-partnerships-bangalore-ngos`,
            image: `${SITE.url}/media/stories/corporate-csr/corporate-csr-partnerships-bangalore-ngos.webp`,
            datePublished: "2026-12-16T11:30:00+05:30",
            dateModified: "2026-12-16T11:30:00+05:30",
            author: {
              "@type": "Person",
              "@id": `${SITE.url}/about/sunita-bai#person`,
              name: "Sunita Bai",
              jobTitle: "Head Caregiver & Matron",
              url: `${SITE.url}/about/sunita-bai`,
              worksFor: {
                "@type": "Organization",
                "@id": `${SITE.url}/#organization`,
                name: SITE.name,
                url: SITE.url,
              },
            },
          },
          {
            "@type": "BlogPosting",
            headline: "Section 80G Tax Rules for Charity Donations in India",
            url: `${SITE.url}/stories/section-80g-tax-rules-charity-donations-india`,
            image: `${SITE.url}/media/stories/section-80g/section-80g-charity-tax-deduction-india.webp`,
            datePublished: "2026-12-16T09:00:00+05:30",
            dateModified: "2026-12-16T09:00:00+05:30",
            author: {
              "@type": "Person",
              "@id": `${SITE.url}/about/sunita-bai#person`,
              name: "Sunita Bai",
              jobTitle: "Head Caregiver & Matron",
              url: `${SITE.url}/about/sunita-bai`,
              worksFor: {
                "@type": "Organization",
                "@id": `${SITE.url}/#organization`,
                name: SITE.name,
                url: SITE.url,
              },
            },
          },
          {
            "@type": "BlogPosting",
            headline: "How to Sponsor Meals (Annadana) & Donate to Orphanages in Bangalore (80G Tax Exemption Guide)",
            url: `${SITE.url}/stories/sponsor-meals-orphanage-bangalore-guide`,
            image: `${SITE.url}/media/hero-star-hearts.jpg`,
            datePublished: "2026-01-15T08:00:00+05:30",
            dateModified: "2026-11-30T12:00:00+05:30",
            author: {
              "@type": "Person",
              "@id": `${SITE.url}/about/sunita-bai#person`,
              name: "Sunita Bai",
              jobTitle: "Head Caregiver & Matron",
              url: `${SITE.url}/about/sunita-bai`,
              worksFor: {
                "@type": "Organization",
                "@id": `${SITE.url}/#organization`,
                name: SITE.name,
                url: SITE.url,
              },
            },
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
            name: "Blog & Donor Guides",
            item: `${SITE.url}/blog`,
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
      <Breadcrumbs items={[{ label: "Blog & Guides" }]} />
      <PageHero
        eyebrow="Donor Resources & Knowledge Base"
        title="Janaseva Ashrama Blog & Guides"
        lead="Clear, verified guides for donors in Bangalore. Learn how to verify government licensing under the JJ Act, claim 50% tax deductions under Section 80G, and celebrate life milestones with children."
      />

      <Section tone="cream" className="py-12">
        <Container className="max-w-5xl">
          {/* Featured Article Cards */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-stone-200 shadow-sm mb-8">
            <span className="inline-block px-3 py-1 bg-amber-100 text-amber-900 text-xs font-bold rounded-full mb-3 uppercase tracking-wider">
              Corporate CSR &amp; Section 135 · December 2026
            </span>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 mb-3">
              <Link
                href="/stories/corporate-csr-partnerships-bangalore-ngos"
                className="hover:text-emerald-800 transition"
              >
                Corporate CSR Partnerships With Verified Bangalore NGOs
              </Link>
            </h2>
            <p className="text-stone-600 text-sm md:text-base leading-relaxed mb-6">
              A statutory compliance walkthrough for Bengaluru CSR committees and CAs covering Section 135 thresholds, MCA Form CSR-1 (CSR00078800), Schedule VII budgets, Karnataka JJ Act Form 28 safeguarding, and Form CSR-2 reporting.
            </p>
            <div className="flex items-center justify-between pt-4 border-t border-stone-100 text-xs text-stone-500">
              <span>
                By{" "}
                <Link href="/about/sunita-bai" className="font-semibold text-stone-700 hover:text-emerald-800 underline underline-offset-2">
                  Sunita Bai, Head Caregiver
                </Link>{" "}
                · 8 min read
              </span>
              <Link
                href="/stories/corporate-csr-partnerships-bangalore-ngos"
                className="font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1"
              >
                Read CSR Compliance Guide &rarr;
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 md:p-8 border border-stone-200 shadow-sm mb-8">
            <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-900 text-xs font-bold rounded-full mb-3 uppercase tracking-wider">
              Tax &amp; Compliance · December 2026
            </span>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 mb-3">
              <Link
                href="/stories/section-80g-tax-rules-charity-donations-india"
                className="hover:text-emerald-800 transition"
              >
                Section 80G Tax Rules for Charity Donations in India
              </Link>
            </h2>
            <p className="text-stone-600 text-sm md:text-base leading-relaxed mb-6">
              Learn how Old vs New Tax Regime rules, the ₹2,000 cash cap, Form 10AC, Form 10BD, and Form 10BE affect Section 80G tax deductions for charity donations and orphanage meal sponsorships.
            </p>
            <div className="flex items-center justify-between pt-4 border-t border-stone-100 text-xs text-stone-500">
              <span>
                By{" "}
                <Link href="/about/sunita-bai" className="font-semibold text-stone-700 hover:text-emerald-800 underline underline-offset-2">
                  Sunita Bai, Head Caregiver
                </Link>{" "}
                · 8 min read
              </span>
              <Link
                href="/stories/section-80g-tax-rules-charity-donations-india"
                className="font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1"
              >
                Read Tax Rules &rarr;
              </Link>
            </div>
          </div>

          {/* Featured Annadana Guide Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-stone-200 shadow-sm mb-10">
            <span className="inline-block px-3 py-1 bg-amber-400 text-stone-900 text-xs font-bold rounded-full mb-3 uppercase tracking-wider">
              Featured 2026 Comprehensive Guide
            </span>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 mb-3">
              <Link
                href="/stories/sponsor-meals-orphanage-bangalore-guide"
                className="hover:text-emerald-800 transition"
              >
                How to Sponsor Meals (Annadana) & Donate to Orphanages in Bangalore (80G Tax Exemption Guide)
              </Link>
            </h2>
            <p className="text-stone-600 text-sm md:text-base leading-relaxed mb-6">
              A comprehensive guide for donors across Bengaluru covering Karnataka Directorate of Child Protection registration (JJ Act KA18CH0242), Form 10AC Section 80G tax exemptions, meal cost breakdowns, visiting hours, and in-person birthday celebration bookings.
            </p>
            <div className="flex items-center justify-between pt-4 border-t border-stone-100 text-xs text-stone-500">
              <span>
                By{" "}
                <Link href="/about/sunita-bai" className="font-semibold text-stone-700 hover:text-emerald-800 underline underline-offset-2">
                  Sunita Bai, Head Caregiver
                </Link>{" "}
                · 6 min read
              </span>
              <Link
                href="/stories/sponsor-meals-orphanage-bangalore-guide"
                className="font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1"
              >
                Read Complete Guide &rarr;
              </Link>
            </div>
          </div>

          {/* Documentary Journal Section */}
          <div className="bg-emerald-950 text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Documentary Journal</span>
              <h3 className="text-xl md:text-2xl font-serif font-bold mt-1 mb-2">
                Stories from Daily Life at Janaseva
              </h3>
              <p className="text-stone-300 text-sm max-w-xl">
                Read authentic, grounded chapters on how morning nutrition, evening study hours, and playful afternoons shape the lives of 25 resident boys.
              </p>
            </div>
            <Link
              href="/stories"
              className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-stone-900 font-bold rounded-xl text-sm transition shadow shrink-0"
            >
              Explore All Stories &rarr;
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
