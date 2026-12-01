import type { Metadata } from "next";
import { PageHero, Section, Container } from "@/components/ui";
import { CorporateFormClient } from "@/components/CorporateFormClient";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SevaComparisonTable } from "@/components/sxo/SevaComparisonTable";
import { TaxSavingsCalculator } from "@/components/sxo/TaxSavingsCalculator";
import { SubpageJsonLd } from "@/components/sxo/PageSchema";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Corporate Giving & Company Impact Hub | Janaseva Ashrama",
  description:
    "Register your corporate organization, launch employee matching campaigns, plan volunteering days, and receive audited CSR impact reports.",
  alternates: {
    canonical: `${SITE.url}/company-impact`,
  },
  openGraph: {
    title: "Corporate Giving & CSR Impact Hub · Janaseva Ashrama Bangalore",
    description: "Launch employee giving campaigns, team volunteering, and compliant CSR contributions for child welfare.",
    url: `${SITE.url}/company-impact`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Corporate CSR Impact with Janaseva Ashrama",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CSR & Company Impact · Janaseva Ashrama Bangalore",
    description: "Audited CSR programs with Form 10AC and CSR-1 registration.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

export default function CompanyImpactPage() {
  return (
    <>
      <SubpageJsonLd
        path="/company-impact"
        title="Corporate Giving & Company Impact Hub | Janaseva Ashrama"
        description="Register your corporate organization, launch employee matching campaigns, plan volunteering days, and receive audited CSR impact reports."
        breadcrumbLabel="Company Impact"
      />
      <Breadcrumbs items={[{ label: "Company Impact" }]} />
      <PageHero
        eyebrow="Corporate Partnerships"
        title="Company Impact Hub"
        lead="Register your company, create team campaigns, volunteer as teams, and request CSR reporting based on verified data."
      />
      <Section tone="cream" className="py-12">
        <Container className="max-w-5xl space-y-8">
          <AioAnswerCapsule
            id="company-impact-answer"
            eyebrow="MCA CSR-1 Eligible Implementation Partner"
            question="Can Indian companies partner with Janaseva Ashrama for Section 135 CSR grants?"
            answer={`Yes. ${SITE.legalName} holds valid MCA Form CSR-1 (${SITE.csrNumber}), Form 10AC Section 80G (${SITE.urn}), Section 12AA, and Govt. of Karnataka JJ Act (${SITE.jjActNumber}) registrations for Schedule VII hunger eradication and child education programs in Bengaluru.`}
            primaryCta={{ label: "View Corporate CSR Overview →", href: "/corporate" }}
            secondaryCta={{ label: "Download Legal PDFs →", href: "/transparency" }}
          />
          <CorporateFormClient />
          <SevaComparisonTable variant="csr" id="company-csr-matrix" />
          <TaxSavingsCalculator defaultAmount={25000} />
        </Container>
      </Section>
    </>
  );
}
