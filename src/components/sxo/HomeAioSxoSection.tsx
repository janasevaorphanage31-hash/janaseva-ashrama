import { Container, Section } from "@/components/ui";
import { SITE } from "@/lib/site";
import { AioAnswerCapsule } from "./AioAnswerCapsule";
import { IntentRouterStrip } from "./IntentRouterStrip";
import { SevaComparisonTable } from "./SevaComparisonTable";
import { TaxSavingsCalculator } from "./TaxSavingsCalculator";

/**
 * Pure server-rendered AIO + SXO hub rendered on `/` below the fold so every crawler
 * and human skimmer sees a direct answer capsule, 5-path intent router, comparison table,
 * and interactive 80G tax calculator without clicking client tabs.
 */
export function HomeAioSxoSection() {
  return (
    <Section id="quick-overview" tone="sand" className="py-10 md:py-16 border-t border-teal-900/10">
      <Container className="space-y-8">
        <IntentRouterStrip />

        <AioAnswerCapsule
          id="aio-direct-summary"
          tone="sand"
          eyebrow="At-a-Glance Verified Summary"
          question="How much does it cost to sponsor meals, birthdays, or education at Janaseva Ashrama?"
          answer={`At Janaseva Ashrama (${SITE.locality}, Bengaluru - ${SITE.pincode}) — a govt-registered children's home and Anathashrama (ಜನಸೇವಾ ಅನಾಥಾಶ್ರಮ) — donors can sponsor a warm single satvik meal for ₹101, a 25-boy personalized WhatsApp birthday song blessing for ₹700, breakfast for all 25 boys for ₹1,500, or full-day 4-meal Annadana for ₹4,500. Managed by ${SITE.legalName} (JJ Act ${SITE.jjActNumber}, CSR ${SITE.csrNumber}), every gift qualifies for 50% tax relief under Section 80G.`}
          primaryCta={{ label: "Sponsor Meals or Care →", href: "/donate" }}
          secondaryCta={{ label: "Inspect Legal Certificates →", href: "/transparency" }}
        />

        <SevaComparisonTable variant="sponsorship" />
        <TaxSavingsCalculator defaultAmount={2500} />
      </Container>
    </Section>
  );
}
