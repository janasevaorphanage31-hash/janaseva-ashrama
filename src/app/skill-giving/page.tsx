import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section } from "@/components/ui";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AioAnswerCapsule } from "@/components/sxo/AioAnswerCapsule";
import { SevaComparisonTable } from "@/components/sxo/SevaComparisonTable";
import { SubpageJsonLd } from "@/components/sxo/PageSchema";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Skill-Based Volunteering | Janaseva Ashrama Bangalore",
  description:
    "Share your professional expertise with resident children at Janaseva Ashrama. Teaching, coding, arts, photography, healthcare, and mentoring.",
  alternates: {
    canonical: `${SITE.url}/skill-giving`,
  },
  openGraph: {
    title: "Give Your Skill · Skill Volunteering · Janaseva Ashrama Bangalore",
    description: "Share your professional expertise with 25 resident boys at Janaseva Ashrama. Teaching, technology, arts, and mentoring.",
    url: `${SITE.url}/skill-giving`,
    siteName: SITE.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: `${SITE.url}/media/hero-star-hearts.jpg`,
        width: 1200,
        height: 675,
        alt: "Skill Volunteering with Children at Janaseva Ashrama",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Skill Volunteering · Janaseva Ashrama Bangalore",
    description: "Teach, mentor, or guide resident children in Bangalore using your skills.",
    images: [`${SITE.url}/media/hero-star-hearts.jpg`],
  },
};

const skills = [
  "Teaching",
  "Design",
  "Photography",
  "Video",
  "Technology",
  "Marketing",
  "Healthcare support",
  "Events",
  "Fundraising",
  "Operations",
];

export default function SkillGivingPage() {
  return (
    <>
      <SubpageJsonLd
        path="/skill-giving"
        title="Give Your Skill · Skill-Based Volunteering · Janaseva Ashrama Bangalore"
        description="Share your professional expertise with resident children at Janaseva Ashrama. Teaching, coding, arts, photography, healthcare, and mentoring."
        breadcrumbLabel="Skill Giving"
      />
      <Breadcrumbs items={[{ label: "Skill Giving" }]} />
      <PageHero
        eyebrow="Give your skill"
        title="Sometimes the most useful thing you can give is what you already know."
        lead="Tell Janaseva what you can do. The team can review your skill, timing and safeguarding requirements before matching it to an activity."
      />
      <Section tone="cream">
        <Container className="max-w-5xl space-y-8">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {skills.map((s) => (
              <div
                key={s}
                className="rounded-2xl bg-white p-4 text-sm font-semibold text-teal-900 ring-1 ring-teal-900/10"
              >
                {s}
              </div>
            ))}
          </div>
          <div>
            <Link
              href="/get-involved?interest=Other#join"
              className="inline-block rounded-xl bg-saffron px-6 py-3 text-sm font-bold text-white hover:bg-saffron-dark transition"
            >
              Tell us your skill →
            </Link>
          </div>
          <AioAnswerCapsule
            id="skill-giving-answer"
            eyebrow="Skill Volunteering · Turahalli Campus"
            question="What teaching and professional skills can volunteers contribute at Janaseva Ashrama?"
            answer={`Software engineers, teachers, doctors, artists, and photographers mentor 25 resident boys (ages 7–18) at ${SITE.locality}, Bengaluru through weekend tuition (Maths, Science, Spoken English), coding labs, health camps, and sports under JJ Act (${SITE.jjActNumber}) child safeguarding guidelines.`}
            primaryCta={{ label: "Apply via Janaseva Crew →", href: "/janaseva-crew" }}
            secondaryCta={{ label: "Explore CSR Team Days →", href: "/corporate" }}
          />
          <SevaComparisonTable variant="volunteer" id="skill-tracks" />
        </Container>
      </Section>
    </>
  );
}
