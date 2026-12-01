import type { Metadata } from "next";
import { Container, PageHero, Section } from "@/components/ui";
import { CommunityV2Section } from "@/components/sections/CommunityV2Section";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SevaComparisonTable } from "@/components/sxo/SevaComparisonTable";
import { JsonLdScript, SubpageJsonLd } from "@/components/sxo/PageSchema";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Volunteer in Bangalore - Give 2.5 Hours a Week | Janaseva Ashrama",
  description:
    "Give 2.5 hours a week on weekends to teach, mentor, or coach 25 orphaned boys at Janaseva Ashrama in Turahalli, Bangalore South. Earn a verified NGO certificate.",
  keywords: [
    "volunteer bangalore",
    "volunteer in orphanage bangalore",
    "weekend volunteering bangalore",
    "teach kids bangalore ngo",
    "janaseva ashrama volunteer",
    "2.5 hours week volunteer",
  ],
  alternates: {
    canonical: `${SITE.url}/get-involved`,
  },
  openGraph: {
    title: "Volunteer in Bangalore · Janaseva Ashrama",
    description: "Give 2.5 hours a week on weekends to teach, mentor, or coach 25 boys in Bangalore South.",
    url: `${SITE.url}/get-involved`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Volunteer with Janaseva Ashrama Bangalore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Volunteer with Children · Janaseva Ashrama Bangalore",
    description: "Weekend mentorship and teaching opportunities in Bangalore.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

export default function GetInvolvedPage() {
  return (
    <>
      <SubpageJsonLd
        path="/get-involved"
        title="Volunteer in Bangalore - Give 2.5 Hours a Week | Janaseva Ashrama"
        description="Give 2.5 hours a week on weekends to teach, mentor, or coach 25 orphaned boys at Janaseva Ashrama in Turahalli, Bangalore South. Earn a verified NGO certificate."
        breadcrumbLabel="Volunteer & Mentor"
      />
      <JsonLdScript
        data={{
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: "How to Volunteer With Children at Janaseva Ashrama in Bengaluru",
          description: "3 steps to join weekend mentoring (2.5 hours/week) for 25 resident boys in Turahalli, South Bengaluru.",
          totalTime: "PT2H30M",
          step: [
            {
              "@type": "HowToStep",
              position: 1,
              name: "Choose a Weekend Track",
              text: "Pick Academic & Spoken English tutoring, Sports & Yoga coaching, or Skill-Based Workshops.",
            },
            {
              "@type": "HowToStep",
              position: 2,
              name: "Submit the Volunteer Registration Form",
              text: "Complete your availability and safeguarding declaration in the form below.",
            },
            {
              "@type": "HowToStep",
              position: 3,
              name: "Attend Campus Orientation & Earn Certificate",
              text: `Visit our campus at ${SITE.address} (10:00 AM–6:00 PM) and receive an NGO volunteering certificate.`,
            },
          ],
        }}
      />
      <Breadcrumbs items={[{ label: "Volunteer & Mentor" }]} />
      <PageHero
        eyebrow="Weekend Mentorship · 2.5 Hours / Week"
        title="Give 2.5 hours a week. Change a child's story forever."
        lead="Love, mentorship, and brotherhood cannot be bought. Join us on weekends to teach Spoken English, coach sports, guide art, or partner through corporate CSR at Janaseva Ashrama in Turahalli, Bangalore South."
      />
      <Section tone="sand" className="py-10">
        <Container className="space-y-8">
          <AioAnswerCapsule
            id="volunteer-quick-answer"
            tone="sand"
            eyebrow="Weekend Volunteering in Bengaluru"
            question="How can college students, professionals, and teams volunteer at Janaseva Ashrama?"
            answer={`Volunteers commit just 2.5 hours per weekend at ${SITE.locality}, Bengaluru (${SITE.pincode}) to teach Spoken English, math, chess, or sports to 25 boys aged 7–18. Individuals and corporate teams undergo basic child-safeguarding orientation and receive a verified NGO Volunteering Certificate.`}
            primaryCta={{ label: "Apply in Form Below ↓", href: "#join" }}
            secondaryCta={{ label: "Share Pro-Bono Skill →", href: "/skill-giving" }}
          />
          <SevaComparisonTable variant="volunteer" id="volunteer-tracks" />
        </Container>
      </Section>
      <CommunityV2Section standalone />
    </>
  );
}
