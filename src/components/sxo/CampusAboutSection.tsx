import Image from "next/image";
import Link from "next/link";
import { Container, Section } from "@/components/ui";
import { AshramaMapEmbed } from "@/components/AshramaMapEmbed";
import { SITE } from "@/lib/site";
import { AioAnswerCapsule } from "./AioAnswerCapsule";
import { SevaComparisonTable } from "./SevaComparisonTable";
import { TaxSavingsCalculator } from "./TaxSavingsCalculator";

const CAMPUS_SNAPSHOTS = [
  {
    src: "/media/real-matron-mentorship.jpg",
    alt: "Caregiver sitting eye-level mentoring resident boys at Janaseva Ashrama",
    caption: "Eye-Level Mentorship & Daily Homework Care",
  },
  {
    src: "/media/real-study-hall-wave.jpg",
    alt: "All 25 boys studying and smiling inside the Turahalli study hall",
    caption: "25 Boys Active Study Hall in Turahalli",
  },
  {
    src: "/media/real-warm-milk-mugs.jpg",
    alt: "Resident boys holding warm evening milk mugs together",
    caption: "Wholesome Daily Meals & Morning Cow Milk",
  },
];

const DAILY_ROUTINE = [
  { time: "6:00 AM", activity: "Wake-up, Yoga & Dawn Sanskrit Prayers (Shlokas)" },
  { time: "7:30 AM", activity: "Hot Idli, Sambar, Chutney & Pure Cow Milk Breakfast" },
  { time: "8:30 AM – 3:45 PM", activity: "Regular Bengaluru School Attendance (100% Enrolled)" },
  { time: "4:30 PM", activity: "Fresh Fruit, Badam Milk, Chess, Carrom & Cricket Play" },
  { time: "6:00 PM – 7:45 PM", activity: "Supervised Study Hours, Homework & Abacus / English Coaching" },
  { time: "8:00 PM", activity: "Wholesome Hot Dinner & Safe Dormitory Rest" },
];

/**
 * Answers the core SXO intent for `/about`, `/about-us`, `/ashram`, `/ashrama`, and `/campus`:
 * explains the ACTIVE residential home at Turahalli today (before the future campus expansion vision).
 */
export function CampusAboutSection() {
  return (
    <Section id="active-home" tone="cream" className="py-10 md:py-14">
      <Container className="space-y-8 max-w-6xl">
        <AioAnswerCapsule
          id="about-janaseva-answer"
          eyebrow="About Janaseva Ashrama · Active Campus Today"
          question="What is Janaseva Ashrama in Bengaluru and who lives at the campus?"
          answer={`Janaseva Ashrama (Makkala Ashraya Kendra), operated by ${SITE.legalName} since April 2013, is a licensed residential home at ${SITE.locality}, Bangalore - ${SITE.pincode} caring for 25 orphaned and underprivileged boys (ages 7–18). Registered under the Govt. of Karnataka JJ Act (${SITE.jjActNumber}), it provides daily satvik meals, schooling, healthcare, and motherly care.`}
          primaryCta={{ label: "Sponsor 1 Day Food / Care →", href: "/donate" }}
          secondaryCta={{ label: "Meet Care Lead Sunita Bai →", href: "/about/sunita-bai" }}
        />

        {/* Operational Facts + Visiting Hours + Daily Rhythm */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-6 ring-1 ring-teal-900/10 shadow-xs space-y-4">
            <div>
              <span className="inline-block rounded-lg bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                Active Residential Home · {SITE.locality}
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-teal-950">
                Visit &amp; Campus Details (Bengaluru {SITE.pincode})
              </h2>
            </div>

            <dl className="space-y-3 text-sm border-t border-teal-900/10 pt-3">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-teal-900/60">
                  Operational Home Address
                </dt>
                <dd className="font-medium text-teal-950 mt-0.5">{SITE.address}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-teal-900/60">
                  Google Maps Plus Code &amp; Coordinates
                </dt>
                <dd className="font-mono text-xs font-bold text-teal-900 mt-0.5">
                  {SITE.mapsPlusCode} ({SITE.geo.latitude}, {SITE.geo.longitude}) · {SITE.mapsRating.ratingValue} ★ ({SITE.mapsRating.reviewCount} reviews)
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-teal-900/60">
                  Visiting Hours &amp; Food Drop-off
                </dt>
                <dd className="font-semibold text-teal-900 mt-0.5">
                  {SITE.visitingHours}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-teal-900/60">
                    Care Leadership
                  </dt>
                  <dd className="mt-0.5">
                    <Link href="/about/sunita-bai" className="font-bold text-teal-800 underline hover:text-saffron-dark">
                      Sunita Bai &amp; Trustees →
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-teal-900/60">
                    Direct Coordinator
                  </dt>
                  <dd className="mt-0.5">
                    <a href={`tel:${SITE.phoneIntl}`} className="font-bold text-teal-800 hover:text-saffron-dark">
                      +91 {SITE.phone}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={SITE.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring inline-flex items-center rounded-xl bg-teal-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-800 transition"
              >
                Open Google Maps Directions ↗
              </a>
              <Link
                href="/transparency"
                className="focus-ring inline-flex items-center rounded-xl border border-teal-900/20 bg-cream px-4 py-2.5 text-xs font-bold text-teal-950 hover:bg-sand transition"
              >
                Inspect 80G &amp; Form 28 PDFs →
              </Link>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 ring-1 ring-teal-900/10 shadow-xs space-y-4">
            <div>
              <span className="inline-block rounded-lg bg-saffron/15 px-3 py-1 text-xs font-bold text-saffron-dark">
                How Every Day Runs
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-teal-950">
                Daily Care Schedule for 25 Resident Boys
              </h2>
            </div>

            <ol className="space-y-2 border-t border-teal-900/10 pt-3">
              {DAILY_ROUTINE.map((slot) => (
                <li
                  key={slot.time}
                  className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 rounded-xl bg-cream/60 px-3.5 py-2 text-xs sm:text-sm"
                >
                  <span className="font-mono font-bold text-teal-900 shrink-0 sm:w-36">{slot.time}</span>
                  <span className="text-teal-950/80">{slot.activity}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <AshramaMapEmbed id="campus-map" variant="full" />

        {/* Real Active Campus Photographs */}
        <div className="grid gap-4 sm:grid-cols-3">
          {CAMPUS_SNAPSHOTS.map((photo) => (
            <div
              key={photo.src}
              className="overflow-hidden rounded-3xl bg-white ring-1 ring-teal-900/10 shadow-xs"
            >
              <div className="relative aspect-[16/10] w-full bg-teal-950/10">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  loading="lazy"
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
              </div>
              <p className="px-4 py-3 text-xs font-bold text-teal-950">{photo.caption}</p>
            </div>
          ))}
        </div>

        <SevaComparisonTable variant="sponsorship" />
        <TaxSavingsCalculator />
      </Container>
    </Section>
  );
}
