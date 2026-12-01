import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section, Container } from "@/components/ui";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SevaComparisonTable } from "@/components/sxo/SevaComparisonTable";
import { SubpageJsonLd } from "@/components/sxo/PageSchema";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "NGO & Community Partners · Janaseva Ashrama Bangalore",
  description:
    "Partner with Janaseva Ashrama for Section 135 CSR grants, employee volunteering, ration drives, and grassroots child welfare across Bengaluru and Karnataka.",
  alternates: {
    canonical: `${SITE.url}/partners`,
  },
  openGraph: {
    title: "NGO & Community Partners · Janaseva Ashrama Bangalore",
    description: "Partner with Janaseva Ashrama on CSR grants, skill volunteering, and community welfare for 25 resident boys in Bengaluru.",
    url: `${SITE.url}/partners`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Janaseva Ashrama Community Partners",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Community & NGO Partners · Janaseva Ashrama Bangalore",
    description: "Collaborative grassroots partnerships for child welfare in Bangalore South.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

export default function PartnersPage() {
  return (
    <>
      <SubpageJsonLd
        path="/partners"
        title="NGO & Community Partners · Janaseva Ashrama Bangalore"
        description="Partner with Janaseva Ashrama for Section 135 CSR grants, employee volunteering, ration drives, and grassroots child welfare across Bengaluru."
        breadcrumbLabel="Partners"
      />
      <Breadcrumbs items={[{ label: "Partners" }]} />
      <PageHero
        eyebrow="Institutional & Community Collaborations"
        title="Partner With Janaseva Ashrama"
        lead={`Registered NGO collaborations, Section 135 Corporate CSR (MCA ${SITE.csrNumber}), pediatric health camps, and civic food drives supporting 25 resident boys in South Bengaluru.`}
      />
      <Section tone="cream" className="py-12">
        <Container className="max-w-5xl space-y-8">
          <AioAnswerCapsule
            id="partners-summary"
            eyebrow="Institutional Partnership Summary"
            question="How can companies, NGOs, and civic groups collaborate with Janaseva Ashrama?"
            answer={`Registered under JJ Act (${SITE.jjActNumber}), Form 10AC 80G (${SITE.urn}), Section 12AA, and MCA CSR-1 (${SITE.csrNumber}), Janaseva Ashrama partners with CSR committees, volunteer doctor networks, and resident welfare associations in Bengaluru for annual tuition, ration sponsorship, and campus health camps.`}
            primaryCta={{ label: "Open Corporate CSR Hub →", href: "/corporate" }}
            secondaryCta={{ label: "Apply via NGO Network →", href: "/ngo-network" }}
          />

          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-3xl bg-white p-6 ring-1 ring-teal-900/10 shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-teal-950">Corporate CSR Grants</h2>
                <p className="mt-2 text-xs sm:text-sm text-teal-950/75 leading-relaxed">
                  MCA Form CSR-1 ({SITE.csrNumber}) eligible Schedule VII nutrition, education &amp; childcare grants with Form 10AC 80G receipts.
                </p>
              </div>
              <Link href="/corporate" className="mt-4 inline-block text-xs font-bold text-saffron-dark hover:underline">
                Go to Corporate CSR Hub →
              </Link>
            </div>
            <div className="rounded-3xl bg-white p-6 ring-1 ring-teal-900/10 shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-teal-950">NGO &amp; Medical Camps</h2>
                <p className="mt-2 text-xs sm:text-sm text-teal-950/75 leading-relaxed">
                  Joint pediatric checkups, eye/dental screenings, textbook distribution, and grassroots resource coordination in Karnataka.
                </p>
              </div>
              <Link href="/ngo-network" className="mt-4 inline-block text-xs font-bold text-saffron-dark hover:underline">
                Submit Collaboration Proposal →
              </Link>
            </div>
            <div className="rounded-3xl bg-white p-6 ring-1 ring-teal-900/10 shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-teal-950">Campus Team Drives</h2>
                <p className="mt-2 text-xs sm:text-sm text-teal-950/75 leading-relaxed">
                  Organize college alumni groups, workplace matching drives, or weekend mentoring sessions at our Turahalli campus.
                </p>
              </div>
              <Link href="/team-impact" className="mt-4 inline-block text-xs font-bold text-saffron-dark hover:underline">
                Launch Team Drive →
              </Link>
            </div>
          </div>

          <SevaComparisonTable variant="csr" id="partners-credentials" />
        </Container>
      </Section>
    </>
  );
}
