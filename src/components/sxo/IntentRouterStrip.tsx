import Link from "next/link";
import { SITE } from "@/lib/site";

interface IntentPathway {
  badge: string;
  title: string;
  summary: string;
  costHint: string;
  href: string;
  cta: string;
}

const PATHWAYS: IntentPathway[] = [
  {
    badge: "Immediate Seva",
    title: "Feed Daily Meals",
    summary: "Sponsor hot breakfast, satvik lunch, or a full 24-hour Annadana for all 25 boys.",
    costHint: "₹101 – ₹4,500",
    href: "/donate",
    cta: "Sponsor Meals →",
  },
  {
    badge: "Most Popular",
    title: "Celebrate Birthday",
    summary: "Book cake, feast, or personalized birthday song blessing delivered on WhatsApp in 3 hrs.",
    costHint: "₹700 – ₹7,501",
    href: "/celebrate-birthday",
    cta: "Book Celebration →",
  },
  {
    badge: "About & Visit",
    title: "Visit Turahalli Home",
    summary: `See our licensed residential home in ${SITE.locality}, timings (10 AM–6 PM) & map.`,
    costHint: `Bengaluru ${SITE.pincode}`,
    href: "/campus",
    cta: "Campus & Visit →",
  },
  {
    badge: "Tax & Legal",
    title: "Verify 80G & JJ Act",
    summary: `Inspect Form 28 (${SITE.jjActNumber}), 80G Form 10AC, 12AA & CSR-1 (${SITE.csrNumber}) PDFs.`,
    costHint: "50% Tax Relief",
    href: "/transparency",
    cta: "View Certificates →",
  },
  {
    badge: "Teams & Time",
    title: "CSR or Volunteer",
    summary: "Partner for Sec 135 CSR grants or mentor the boys for 2.5 hrs on weekends.",
    costHint: `${SITE.csrNumber}`,
    href: "/corporate",
    cta: "Explore CSR & Crew →",
  },
];

/**
 * SXO Persona Intent Router allowing every visitor type to locate their goal in <5 seconds.
 */
export function IntentRouterStrip({
  heading = "Choose Your Path at Janaseva Ashrama in 5 Seconds",
  id = "choose-your-path",
}: {
  heading?: string;
  id?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={`${id}-title`} className="font-display text-xl sm:text-2xl font-bold text-teal-950">
          {heading}
        </h2>
        <Link
          href="/orphanage-bangalore"
          className="text-xs font-bold text-teal-800 hover:text-saffron-dark underline underline-offset-2"
        >
          Serving All Bengaluru Neighbourhoods →
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {PATHWAYS.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="focus-ring group rounded-2xl bg-white p-4 ring-1 ring-teal-900/10 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md hover:ring-saffron/50 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-800">
                  {item.badge}
                </span>
                <span className="font-mono text-[11px] font-bold text-saffron-dark">
                  {item.costHint}
                </span>
              </div>
              <h3 className="mt-2.5 font-display text-base font-bold text-teal-950 group-hover:text-saffron-dark transition">
                {item.title}
              </h3>
              <p className="mt-1 text-xs text-teal-950/70 leading-relaxed">
                {item.summary}
              </p>
            </div>
            <p className="mt-3 text-xs font-bold text-teal-900 group-hover:text-saffron-dark transition">
              {item.cta}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
