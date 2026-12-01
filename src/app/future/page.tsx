import type { Metadata } from "next";
import { Container, PageHero, Section } from "@/components/ui";
import { FutureSection } from "@/components/sections/FutureSection";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SubpageJsonLd } from "@/components/sxo/PageSchema";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Proposed Future Campus Project | Janaseva Ashrama Bangalore",
  description:
    "Learn about our proposed future children's home campus and educational facilities expansion for Janaseva Ashrama.",
  alternates: {
    canonical: `${SITE.url}/future`,
  },
  openGraph: {
    title: "Proposed Future Campus Project · Janaseva Ashrama Bangalore",
    description: "Proposed long-term campus expansion vision for resident children's care and learning facilities.",
    url: `${SITE.url}/future`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Future Campus Vision · Janaseva Ashrama",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Future Campus Vision · Janaseva Ashrama Bangalore",
    description: "Proposed infrastructure plans for future capacity expansion.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

export default function FuturePage() {
  return (
    <>
      <SubpageJsonLd
        path="/future"
        title="Proposed Future Campus Project | Janaseva Ashrama Bangalore"
        description="Learn about our proposed future children's home campus and educational facilities expansion for Janaseva Ashrama."
        breadcrumbLabel="Future Project"
      />
      <Breadcrumbs items={[{ label: "Future Project" }]} />
      <PageHero eyebrow="Proposed future project" title="Our Future" lead="A proposed campus. Not an existing one." />
      <Section tone="cream" className="py-8">
        <Container className="max-w-5xl">
          <AioAnswerCapsule
            id="future-project-note"
            eyebrow="Important Clarity · Active Home vs Future Vision"
            question="Where do the 25 boys currently live while the new permanent campus is planned?"
            answer={`Today, all 25 resident boys live safely at our active licensed residential home at ${SITE.address} (JJ Act ${SITE.jjActNumber}). The Future Campus project shown below is a proposed long-term permanent building expansion open for CSR endowment discussions.`}
            primaryCta={{ label: "See Active Home Today →", href: "/campus" }}
            secondaryCta={{ label: "Support Daily Care Now →", href: "/donate" }}
          />
        </Container>
      </Section>
      <FutureSection standalone />
    </>
  );
}
