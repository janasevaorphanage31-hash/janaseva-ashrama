import Link from "next/link";
import {
  FORM_10AC,
  JJ_ACT_REGISTRATION,
  MCA_CSR_REGISTRATION,
  SECTION_12AA,
  SOCIETY_PAN,
  SITE,
} from "@/lib/site";

export type ComparisonVariant = "sponsorship" | "birthday" | "csr" | "volunteer";

interface ComparisonRow {
  program: string;
  cost: string;
  coverage: string;
  deliverable: string;
  taxOrCompliance: string;
  actionLabel: string;
  actionHref: string;
}

const ROWS_BY_VARIANT: Record<
  ComparisonVariant,
  { heading: string; caption: string; cols: [string, string, string, string, string]; rows: ComparisonRow[] }
> = {
  sponsorship: {
    heading: "Compare Ways to Support 25 Boys at Janaseva Ashrama",
    caption:
      "Verified 2026 sponsorship options, exact costs in INR, included proof, and Section 80G / MCA CSR-1 compliance at Janaseva Ashrama, Bengaluru.",
    cols: ["Program / Tier", "Amount (INR)", "Who & What It Covers", "Proof & Receipt", "80G / Action"],
    rows: [
      {
        program: "Single Satvik Meal or Milk",
        cost: "₹51 – ₹101",
        coverage: "Fresh breakfast/milk (₹51) or full satvik rice, sambar & vegetable lunch (₹101)",
        deliverable: "Instant Razorpay/UPI confirmation + digital receipt",
        taxOrCompliance: "Form 10AC 80G eligible",
        actionLabel: "Give ₹101 →",
        actionHref: "/donate?amount=101",
      },
      {
        program: "Personalized Birthday Song Video",
        cost: "₹700",
        coverage: "All 25 boys hold a custom name placard, sing Happy Birthday & chant Ayu Suktam",
        deliverable: "Delivered to your WhatsApp within 3 hours + 80G receipt",
        taxOrCompliance: "50% u/s 80G Deduction",
        actionLabel: "Book ₹700 →",
        actionHref: "/celebrate-birthday",
      },
      {
        program: "1 Day Meal / Annadana (25 Boys)",
        cost: "₹1,500 – ₹4,500",
        coverage: "Breakfast (₹1,500), Festive Lunch (₹2,500), or Full-Day All 4 Meals (₹4,500)",
        deliverable: "Campus kitchen photo/video update + verified 80G receipt",
        taxOrCompliance: "50% u/s 80G Deduction",
        actionLabel: "Sponsor Day →",
        actionHref: "/donate?amount=2500",
      },
      {
        program: "Birthday Cake, Vidya Kits or Feast",
        cost: "₹1,500 – ₹7,501",
        coverage: "1kg Eggless Cake (₹1,500), Vidya Stationery (₹2,100), Biryani Feast (₹7,500), Full Day (₹7,501)",
        deliverable: "Singing blessing video, cake/meal photos & framed certificate",
        taxOrCompliance: "50% u/s 80G Deduction",
        actionLabel: "Celebrate →",
        actionHref: "/celebrate-birthday",
      },
      {
        program: "Monthly Ration, Clothes or Education",
        cost: "₹1,800 – ₹8,000",
        coverage: "3 Boys Clothes (₹1,800), 1-Boy Ration (₹2,000), 8 Boys Edu (₹2,400), 1-Yr Boy Edu (₹3,200)",
        deliverable: "Makkala Ashraya Kendra supporter record + 80G receipt",
        taxOrCompliance: "Form 28 JJ Act Tier",
        actionLabel: "Supporter Form →",
        actionHref: "/supporter-form",
      },
      {
        program: "Corporate CSR & Annual Adoption",
        cost: "₹25,000+ / Custom",
        coverage: "Employee giving drives, team volunteering days, nutrition or education grants",
        deliverable: "Audited utilisation report, Form 10AC 80G & CSR-1 documentation",
        taxOrCompliance: `CSR-1: ${SITE.csrNumber}`,
        actionLabel: "Partner CSR →",
        actionHref: "/corporate",
      },
    ],
  },
  birthday: {
    heading: "Compare Birthday & Special Occasion Packages (25 Boys)",
    caption:
      "Official birthday celebration options for Janaseva Ashrama resident boys in Bengaluru with WhatsApp video blessings and Form 10AC 80G receipts.",
    cols: ["Birthday Package", "Total Cost", "Food & Gift Included", "WhatsApp Video & Proof", "Tax & Booking"],
    rows: [
      {
        program: "Personalized WhatsApp Video Song",
        cost: "₹700",
        coverage: "Special evening snacks + custom name placard held by 25 boys",
        deliverable: "Happy Birthday song + Ayu Suktam prayer sent in 3 hours",
        taxOrCompliance: "Book Video →",
        actionLabel: "Select ₹700 →",
        actionHref: "/donate?amount=700",
      },
      {
        program: "Birthday Cake Cutting & Song",
        cost: "₹1,500",
        coverage: "Fresh 1kg eggless bakery cake with celebrant icing + sweets",
        deliverable: "25 boys cake cutting & singing video + high-res photos",
        taxOrCompliance: "80G Exempt",
        actionLabel: "Select ₹1,500 →",
        actionHref: "/donate?amount=1500",
      },
      {
        program: "Birthday Vidya Daan (School Kits)",
        cost: "₹2,100",
        coverage: "Class notebooks, pens, art & geometry kits for all 25 boys",
        deliverable: "Signed blessing card + WhatsApp celebration clip",
        taxOrCompliance: "80G Exempt",
        actionLabel: "Select ₹2,100 →",
        actionHref: "/donate?amount=2100",
      },
      {
        program: "Fruits, Snacks & Badam Milk",
        cost: "₹2,501",
        coverage: "10kg apples & bananas, evening snacks & warm badam milk",
        deliverable: "Evening party photos + personalised blessing clip",
        taxOrCompliance: "80G Exempt",
        actionLabel: "Select ₹2,501 →",
        actionHref: "/donate?amount=2501",
      },
      {
        program: "Special Non-Veg Dum Biryani Feast",
        cost: "₹7,500",
        coverage: "Chicken biryani, crispy kababs, boiled eggs, raita & sweet (25 boys)",
        deliverable: "Singing blessing video + feast serving photographs",
        taxOrCompliance: "80G Exempt",
        actionLabel: "Select ₹7,500 →",
        actionHref: "/donate?amount=7500",
      },
      {
        program: "Complete 24-Hour Birthday Seva",
        cost: "₹7,501",
        coverage: "Breakfast, festive lunch + payasam, evening fruits, cake & dinner",
        deliverable: "Gayatri prayer dedication + framed honor certificate + video",
        taxOrCompliance: "80G Exempt",
        actionLabel: "Select ₹7,501 →",
        actionHref: "/donate?amount=7501",
      },
    ],
  },
  csr: {
    heading: "Statutory Registrations & CSR Due-Diligence Matrix",
    caption:
      `Complete regulatory credentials for ${SITE.legalName} (Janaseva Ashrama) verified for Section 135 Corporate Social Responsibility & Section 80G filings.`,
    cols: ["Document / Approval", "Registration Number", "Issuing Government Authority", "Validity & Scope", "Inspect PDF"],
    rows: [
      {
        program: "Juvenile Justice (JJ) Act License",
        cost: JJ_ACT_REGISTRATION.registrationNumber,
        coverage: JJ_ACT_REGISTRATION.authority,
        deliverable: `Form 28 Child Care Institution (${JJ_ACT_REGISTRATION.validity}, ${JJ_ACT_REGISTRATION.capacityLabel})`,
        taxOrCompliance: "Verified Legal Home",
        actionLabel: "View Form 28 →",
        actionHref: JJ_ACT_REGISTRATION.fileUrl,
      },
      {
        program: "Form 10AC (Section 80G)",
        cost: FORM_10AC.urn,
        coverage: FORM_10AC.approvingAuthority,
        deliverable: `DIN ${FORM_10AC.din} · ${FORM_10AC.assessmentYears}`,
        taxOrCompliance: "50% Tax Deduction",
        actionLabel: "View 80G PDF →",
        actionHref: FORM_10AC.fileUrl,
      },
      {
        program: "MCA Form CSR-1 Approval",
        cost: MCA_CSR_REGISTRATION.csrRegistrationNumber,
        coverage: MCA_CSR_REGISTRATION.authority,
        deliverable: `Dated ${MCA_CSR_REGISTRATION.dated} · ${MCA_CSR_REGISTRATION.referenceSrn}`,
        taxOrCompliance: "Sec 135 Schedule VII",
        actionLabel: "View CSR-1 PDF →",
        actionHref: MCA_CSR_REGISTRATION.fileUrl,
      },
      {
        program: "Section 12AA Registration",
        cost: SECTION_12AA.orderNumber,
        coverage: SECTION_12AA.authority,
        deliverable: SECTION_12AA.assessmentYear,
        taxOrCompliance: "Tax-Exempt Trust",
        actionLabel: "View 12AA PDF →",
        actionHref: SECTION_12AA.fileUrl,
      },
      {
        program: "Society PAN & Constitution",
        cost: SOCIETY_PAN.pan,
        coverage: SOCIETY_PAN.authority,
        deliverable: `Constituted ${SOCIETY_PAN.incorporationDate} (13+ Years Active)`,
        taxOrCompliance: "Official Receipt Match",
        actionLabel: "View PAN PDF →",
        actionHref: SOCIETY_PAN.fileUrl,
      },
    ],
  },
  volunteer: {
    heading: "Compare Volunteering & Mentorship Pathways (Bengaluru)",
    caption:
      "Structured weekend mentoring, skill workshops, and corporate volunteering opportunities at Janaseva Ashrama, Turahalli, Banashankari 6th Stage.",
    cols: ["Track", "Time Commitment", "Focus Area with 25 Boys", "Certification & Support", "Apply Now"],
    rows: [
      {
        program: "Janaseva Crew Academic Mentor",
        cost: "2.5 hrs / weekend",
        coverage: "Spoken English, Math, Abacus, Homework & Exam prep",
        deliverable: "Verified NGO Volunteering Certificate + Orientation",
        taxOrCompliance: "Safeguarding Vetted",
        actionLabel: "Apply Mentor →",
        actionHref: "/get-involved?interest=teaching#join",
      },
      {
        program: "Sports, Yoga & Cultural Coach",
        cost: "2–3 hrs / Saturday",
        coverage: "Chess tournaments, carrom, cricket, morning yoga & art",
        deliverable: "Coordinator supervision at Turahalli campus",
        taxOrCompliance: "Student & Pro Open",
        actionLabel: "Join Sports →",
        actionHref: "/get-involved?interest=sports#join",
      },
      {
        program: "Skill-Based Pro Bono Expert",
        cost: "Flexible / Workshop",
        coverage: "Coding, design, career guidance, health & eye camps",
        deliverable: "Matched to resident age group (7–18 yrs)",
        taxOrCompliance: "See Skill Areas",
        actionLabel: "Share Skill →",
        actionHref: "/skill-giving",
      },
      {
        program: "Corporate Team Volunteering Day",
        cost: "Half-Day (10 AM–2 PM)",
        coverage: "Guided campus engagement, sponsored lunch & kit distribution",
        deliverable: "Group coordination + CSR impact documentation",
        taxOrCompliance: "MCA CSR Eligible",
        actionLabel: "Book Team Day →",
        actionHref: "/corporate",
      },
    ],
  },
};

/**
 * Pure SSR semantic HTML comparison table engineered for AI Overviews, Featured Snippets, and SXO conversion clarity.
 */
export function SevaComparisonTable({
  variant = "sponsorship",
  id = "seva-comparison",
}: {
  variant?: ComparisonVariant;
  id?: string;
}) {
  const data = ROWS_BY_VARIANT[variant];

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="rounded-3xl bg-white p-5 sm:p-7 ring-1 ring-teal-900/10 shadow-xs">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-saffron-dark">
            Side-by-Side Comparison · Clear &amp; Verified
          </p>
          <h2 id={`${id}-title`} className="mt-1 font-display text-xl sm:text-2xl font-bold text-teal-950">
            {data.heading}
          </h2>
        </div>
        <Link
          href="#tax-calculator"
          className="text-xs font-bold text-teal-800 hover:text-saffron-dark underline underline-offset-2"
        >
          Calculate 80G Tax Savings ↓
        </Link>
      </div>

      <div className="md:overflow-x-auto md:rounded-2xl md:border md:border-teal-900/10">
        <table className="w-full md:min-w-[680px] border-collapse text-left text-xs sm:text-sm">
          <caption className="sr-only">{data.caption}</caption>
          <thead className="hidden md:table-header-group bg-teal-900 text-white">
            <tr>
              {data.cols.map((col) => (
                <th key={col} scope="col" className="px-4 py-3 font-bold uppercase tracking-wider text-[11px]">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="block space-y-3 md:space-y-0 md:table-row-group md:divide-y md:divide-teal-900/10 bg-white">
            {data.rows.map((row, idx) => (
              <tr
                key={row.program}
                className={`block rounded-2xl border border-teal-900/10 p-3.5 shadow-2xs md:shadow-none md:rounded-none md:border-0 md:p-0 md:table-row ${
                  idx % 2 === 1 ? "bg-cream/45 md:bg-cream/40" : "bg-white"
                }`}
              >
                <th scope="row" className="block md:table-cell px-0 pb-1.5 md:px-4 md:py-3.5 font-display text-sm md:font-sans font-bold text-teal-950 align-top">
                  {row.program}
                </th>
                <td className="block md:table-cell px-0 py-1 md:px-4 md:py-3.5 font-mono font-bold text-saffron-dark md:whitespace-nowrap align-top">
                  <span className="mr-1.5 font-sans text-[10px] font-bold uppercase tracking-wider text-teal-900/55 md:hidden">
                    {data.cols[1]}:
                  </span>
                  {row.cost}
                </td>
                <td className="block md:table-cell px-0 py-1 md:px-4 md:py-3.5 text-teal-950/80 leading-relaxed align-top">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-900/55 md:hidden">
                    {data.cols[2]}
                  </span>
                  {row.coverage}
                </td>
                <td className="block md:table-cell px-0 py-1 md:px-4 md:py-3.5 text-teal-950/75 leading-relaxed align-top">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-teal-900/55 md:hidden">
                    {data.cols[3]}
                  </span>
                  {row.deliverable}
                </td>
                <td className="mt-2 pt-2 border-t border-teal-900/10 md:mt-0 md:pt-3.5 md:border-t-0 flex items-center justify-between gap-2 md:table-cell md:px-4 md:py-3.5 align-top md:whitespace-nowrap">
                  {row.actionHref.endsWith(".pdf") ? (
                    <a
                      href={row.actionHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-lg bg-teal-900 px-3 py-2 md:py-1.5 text-xs font-bold text-white hover:bg-saffron-dark transition shrink-0"
                    >
                      {row.actionLabel}
                    </a>
                  ) : (
                    <Link
                      href={row.actionHref}
                      className="inline-flex items-center rounded-lg bg-teal-900 px-3 py-2 md:py-1.5 text-xs font-bold text-white hover:bg-saffron-dark transition shrink-0"
                    >
                      {row.actionLabel}
                    </Link>
                  )}
                  <p className="md:mt-1 text-[10px] font-semibold text-emerald-800">{row.taxOrCompliance}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
