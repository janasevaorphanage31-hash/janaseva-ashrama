import type { Metadata } from "next";
import { Container, PageHero, Section } from "@/components/ui";
import { TransparencySection } from "@/components/sections/TransparencySection";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SevaComparisonTable } from "@/components/sxo/SevaComparisonTable";
import { TaxSavingsCalculator } from "@/components/sxo/TaxSavingsCalculator";
import { getDocuments } from "@/lib/content";
import { buildBrochureDigitalDocumentsJsonLd, SITE_LAST_UPDATED_ISO } from "@/lib/seo-schema";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Transparency & Governance | Janaseva Ashrama Bangalore",
  description:
    "Verify official JJ Act certificates, Form 10AC 80G tax approvals, Section 12AA orders, trust deeds & financial governance at Janaseva Ashrama Bengaluru.",
  alternates: {
    canonical: `${SITE.url}/transparency`,
  },
  openGraph: {
    title: "Transparency & Governance · Janaseva Ashrama Bangalore",
    description:
      "Verify statutory registrations, 80G Form 10AC tax approvals, and financial audits for Janaseva Ashrama.",
    url: `${SITE.url}/transparency`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Janaseva Ashrama Legal & Financial Governance",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Transparency & Governance · Janaseva Ashrama Bangalore",
    description: "Official registration certificates and Form 10AC 80G tax exemptions.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

export default async function TransparencyPage() {
  const docs = await getDocuments();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${SITE.url}/transparency#webpage`,
        url: `${SITE.url}/transparency`,
        name: "Transparency & Financial Governance · Janaseva Ashrama Bangalore",
        description:
          "Official statutory certificates, Form 10AC Section 80G tax approvals, Juvenile Justice Act registration, and financial governance documents for Janaseva Ashrama.",
        dateModified: SITE_LAST_UPDATED_ISO,
        inLanguage: "en-IN",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".speakable-summary"],
        },
        publisher: {
          "@type": "NGO",
          name: SITE.name,
          legalName: SITE.legalName,
          url: SITE.url,
          taxID: SITE.pan,
          identifier: [SITE.urn, SITE.jjActNumber, SITE.csrNumber, SITE.pan],
        },
        hasCredential: [
          {
            "@type": "GovernmentPermit",
            name: "Juvenile Justice Act Form 28 Registration (KA18CH0242)",
            identifier: SITE.jjActNumber,
            issuedBy: {
              "@type": "GovernmentOrganization",
              name: "Directorate of Child Protection, Government of Karnataka",
            },
            validThrough: "2030-03-26",
          },
          {
            "@type": "GovernmentPermit",
            name: "Income Tax Act Section 80G Approval Order (Form 10AC)",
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
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Transparency & Governance", item: `${SITE.url}/transparency` },
        ],
      },
      ...buildBrochureDigitalDocumentsJsonLd(`${SITE.url}/transparency`),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs items={[{ label: "Transparency & Governance" }]} />
      <PageHero eyebrow="Trust" title="Transparency" lead="Documents, governance, policies and how your donation is handled." />
      <Section tone="cream" className="py-10">
        <Container className="space-y-8">
          <AioAnswerCapsule
            id="transparency-answer"
            eyebrow="Statutory & Tax Exemption Verification"
            question="Is Janaseva Ashrama in Bengaluru government-registered and 80G tax-exempt?"
            answer={`Yes. Operated by ${SITE.legalName} (PAN: ${SITE.pan}, Est. 02/04/2013), Janaseva Ashrama holds a valid Govt. of Karnataka JJ Act Form 28 license (${SITE.jjActNumber} for 25 boys), Income Tax Form 10AC 80G approval (${SITE.urn}), permanent Section 12AA exemption, and MCA Form CSR-1 (${SITE.csrNumber}).`}
            primaryCta={{ label: "Donate With 80G Receipt →", href: "/donate" }}
            secondaryCta={{ label: "Calculate Tax Saved ↓", href: "#tax-calculator" }}
          />
          <SevaComparisonTable variant="csr" id="statutory-summary-table" />
          <TaxSavingsCalculator defaultAmount={2500} />
        </Container>
      </Section>
      <TransparencySection docs={docs} standalone />
    </>
  );
}
