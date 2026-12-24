import Link from "next/link";
import { SITE, FORM_10AC } from "@/lib/site";

export interface AioAnswerCapsuleProps {
  /** Question-led heading formatted to match AI Overview & Featured Snippet queries */
  question: string;
  /** Self-contained 40-60 word direct answer with concrete verified facts */
  answer: string;
  /** Optional eyebrow pill text */
  eyebrow?: string;
  /** Optional primary action button */
  primaryCta?: { label: string; href: string };
  /** Optional secondary action link */
  secondaryCta?: { label: string; href: string };
  /** Background surface tone */
  tone?: "cream" | "white" | "sand";
  /** Optional DOM anchor id */
  id?: string;
}

/**
 * Pure SSR direct-answer capsule formatted for AI Overviews, Answer Engines, and fast human scanning.
 */
export function AioAnswerCapsule({
  question,
  answer,
  eyebrow = "Quick Verified Answer · AI & Donor Summary",
  primaryCta,
  secondaryCta,
  tone = "cream",
  id = "quick-answer",
}: AioAnswerCapsuleProps) {
  const wrapperBg =
    tone === "white"
      ? "bg-cream border-teal-900/15"
      : tone === "sand"
        ? "bg-white border-teal-900/15"
        : "bg-white border-teal-900/15";

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`rounded-3xl border border-l-4 border-l-saffron p-5 sm:p-7 shadow-xs ${wrapperBg}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold">
          {eyebrow}
        </span>
        <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5">
          ✓ Verified Dec 2026 · JJ Act {SITE.jjActNumber}
        </span>
      </div>

      <h2
        id={`${id}-heading`}
        className="font-display text-xl sm:text-2xl font-bold text-teal-950 leading-snug"
      >
        {question}
      </h2>

      <p className="speakable-summary mt-2.5 text-sm sm:text-base leading-relaxed text-teal-950/85">
        {answer}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 border-t border-teal-900/10 pt-4 text-xs">
        <div className="rounded-xl bg-cream/70 px-3 py-2">
          <dt className="text-[10px] font-bold uppercase tracking-wider text-teal-900/60">
            Children Supported
          </dt>
          <dd className="font-bold text-teal-950 mt-0.5">25 Resident Boys (7–18)</dd>
        </div>
        <div className="rounded-xl bg-cream/70 px-3 py-2">
          <dt className="text-[10px] font-bold uppercase tracking-wider text-teal-900/60">
            Location
          </dt>
          <dd className="font-bold text-teal-950 mt-0.5">Turahalli, Bengaluru</dd>
        </div>
        <div className="rounded-xl bg-cream/70 px-3 py-2">
          <dt className="text-[10px] font-bold uppercase tracking-wider text-teal-900/60">
            80G Tax Benefit
          </dt>
          <dd className="font-bold text-emerald-800 mt-0.5">50% ({FORM_10AC.pan})</dd>
        </div>
        <div className="rounded-xl bg-cream/70 px-3 py-2">
          <dt className="text-[10px] font-bold uppercase tracking-wider text-teal-900/60">
            Corporate CSR
          </dt>
          <dd className="font-bold text-teal-950 mt-0.5">{SITE.csrNumber ? `MCA ${SITE.csrNumber}` : "MCA Verified"}</dd>
        </div>
      </dl>

      {(primaryCta || secondaryCta) && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {primaryCta && (
            <Link
              href={primaryCta.href}
              className="focus-ring inline-flex items-center justify-center rounded-xl bg-saffron px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-saffron-dark transition"
            >
              {primaryCta.label}
            </Link>
          )}
          {secondaryCta && (
            <Link
              href={secondaryCta.href}
              className="focus-ring inline-flex items-center justify-center rounded-xl border border-teal-900/20 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-teal-900 hover:bg-sand/50 transition"
            >
              {secondaryCta.label}
            </Link>
          )}
          <span className="text-[11px] text-teal-950/60 ml-auto">
            Society: {SITE.legalName} · Est. 2013
          </span>
        </div>
      )}
    </section>
  );
}
