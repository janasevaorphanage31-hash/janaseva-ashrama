import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section, Container } from "@/components/ui";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SevaComparisonTable } from "@/components/sxo/SevaComparisonTable";
import { SubpageJsonLd } from "@/components/sxo/PageSchema";
import { getMissions } from "@/lib/content";
import { formatINR, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Impact Missions & Collective Seva | Janaseva Ashrama",
  description:
    "Support verified collective impact missions like meal sponsorship challenges and educational supply drives for 25 boys in Bangalore.",
  alternates: {
    canonical: `${SITE.url}/missions`,
  },
  openGraph: {
    title: "Impact Missions · Collective Care Challenges · Janaseva Ashrama",
    description: "Support shared goals like meal and education challenges with real-time verified progress.",
    url: `${SITE.url}/missions`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Janaseva Ashrama Collective Missions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Impact Missions · Janaseva Ashrama Bangalore",
    description: "Community challenges and collective impact drives with 80G tax benefit.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

export default async function MissionsPage() {
  const missions = await getMissions();
  return (
    <>
      <SubpageJsonLd
        path="/missions"
        title="Impact Missions · Community Challenges & Collective Goals · Janaseva Ashrama"
        description="Support verified collective impact missions like meal sponsorship challenges and educational supply drives for 25 boys in Bangalore."
        breadcrumbLabel="Impact Missions"
      />
      <Breadcrumbs items={[{ label: "Impact Missions" }]} />
      <PageHero eyebrow="Impact Missions" title="Join a mission" lead="Support shared goals like meal and education challenges with verified progress." />
      <Section tone="cream" className="pb-6">
        <Container className="space-y-6">
          <AioAnswerCapsule
            id="missions-quick-answer"
            eyebrow="Collective Child Welfare Missions"
            question="How do group giving missions support the 25 boys at Janaseva Ashrama?"
            answer={`Community and employee groups pool contributions toward verified nutrition, school kit, and dormitory care targets for 25 resident boys at Janaseva Ashrama, Bengaluru. Every verified contribution generates an instant Section 80G Form 10AC tax receipt under ${SITE.legalName}.`}
            primaryCta={{ label: "Start a Fundraiser →", href: "/campaigns/new" }}
            secondaryCta={{ label: "Direct Donation →", href: "/donate" }}
          />
          {missions.length === 0 ? (
            <p className="rounded-2xl bg-white p-6 text-teal-900/70">No active missions yet.</p>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {missions.map((m) => {
                const pct = m.targetAmount ? Math.min(100, Math.round((m.raised / m.targetAmount) * 100)) : null;
                return (
                  <li key={m.id} className="rounded-3xl bg-white p-5 ring-1 ring-teal-900/10">
                    <p className="text-xs font-bold uppercase tracking-wider text-saffron-dark">{m.status}</p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-teal-900">{m.title}</h2>
                    <p className="mt-1 text-sm text-teal-950/70">{m.description}</p>
                    {m.targetAmount && (
                      <>
                        <div className="mt-3 h-2 overflow-hidden rounded-xl bg-teal-100"><div className="h-full bg-saffron" style={{ width: `${pct}%` }} /></div>
                        <p className="mt-1 text-xs text-teal-950/70">{formatINR(m.raised)} of {formatINR(m.targetAmount)} ({pct}%)</p>
                      </>
                    )}
                    {m.targetUnits && <p className="mt-1 text-xs text-teal-950/70">Target: {m.targetUnits} {m.unitLabel || "units"}</p>}
                    <p className="mt-1 text-xs text-teal-950/70">Verified supporters: {m.supporters}</p>
                    <Link href={`/impact?mission=${m.slug}`} className="focus-ring mt-3 inline-block rounded-xl bg-teal-800 px-5 py-2 text-sm font-bold text-white">Support mission</Link>
                  </li>
                );
              })}
            </ul>
          )}
          <SevaComparisonTable variant="sponsorship" id="missions-sponsorship-matrix" />
        </Container>
      </Section>
    </>
  );
}
