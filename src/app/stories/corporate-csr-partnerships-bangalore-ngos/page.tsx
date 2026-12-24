import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container, PageHero, Section } from "@/components/ui";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SITE } from "@/lib/site";

const ARTICLE_PATH = "/stories/corporate-csr-partnerships-bangalore-ngos";
const ARTICLE_URL = `${SITE.url}${ARTICLE_PATH}`;
const HERO_IMAGE = "/media/stories/corporate-csr/corporate-csr-partnerships-bangalore-ngos.webp";

export const metadata: Metadata = {
  title: "Corporate CSR Partnerships With Verified Bangalore NGOs",
  description:
    "How Indian companies fund verified child welfare NGOs in Bangalore under Section 135, Schedule VII, MCA Form CSR-1, and Section 80G compliance.",
  keywords: [
    "csr child welfare partnership bangalore ngo",
    "mca form csr-1 verification bangalore",
    "section 135 csr schedule vii india",
    "csr-2 reporting 80g ngo karnataka",
    "janaseva ashrama csr00078800",
    "corporate csr orphanage bangalore",
  ],
  alternates: {
    canonical: ARTICLE_URL,
  },
  openGraph: {
    title: "Corporate CSR Partnerships With Verified Bangalore NGOs",
    description:
      "Section 135 applicability, MCA Form CSR-1, Schedule VII meal & education grants, JJ Act Form 28 due diligence, and Form CSR-2 audit readiness.",
    url: ARTICLE_URL,
    siteName: SITE.name,
    locale: "en_IN",
    type: "article",
    images: [
      {
        url: `${SITE.url}${HERO_IMAGE}`,
        width: 1200,
        height: 675,
        alt: "Corporate CSR partnership compliance dossier in Bangalore",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Corporate CSR Partnerships With Verified Bangalore NGOs",
    description:
      "Section 135 thresholds, Form CSR-1 verification, Schedule VII budgets, and JJ Act child safeguarding checks.",
    images: [`${SITE.url}${HERO_IMAGE}`],
  },
};

const CSR_FAQS = [
  {
    q: "Does Janaseva Ashrama hold active MCA Form CSR-1 registration for corporate grants?",
    a: "Yes, Janaseva Samruddi Education & Rural Development Society (R), operating Janaseva Ashrama in Bengaluru, holds valid Ministry of Corporate Affairs Form CSR-1 Registration No. CSR00078800 (SRN-F98737448, dated 17-09-2024, ROC-Delhi), making it eligible to receive Section 135 CSR grants across India.",
  },
  {
    q: "Which Schedule VII activities apply when sponsoring a boys' children's home?",
    a: "Funding meals, groceries, drinking water purification, and preventive pediatric checkups maps to Schedule VII Clause (i) covering hunger eradication, nutrition, and healthcare, while funding school uniforms, textbooks, digital literacy, and evening tutors maps to Clause (ii) promoting child education.",
  },
  {
    q: "Can startups under the ₹5 crore net profit limit still partner cleanly with Janaseva Ashrama?",
    a: "Yes, companies below statutory Section 135 turnover or profit limits frequently support employee-matched giving, team volunteering drives, or voluntary company grants into Axis Bank NEFT and receive verified digital Section 80G Form 10AC receipts (consult your Chartered Accountant on exact Schedule 80G eligibility under your company's tax filing rules).",
  },
  {
    q: "How can our CSR committee verify child protection standards before signing an MOU?",
    a: "Request Karnataka Directorate of Child Protection Form 28 Certificate KA18CH0242 (valid through 26 March 2030 for 25 resident boys), visit the Turahalli facility during daytime visiting hours (10:00 AM to 6:00 PM), inspect the kitchen and classrooms directly, and review written child safeguarding rules.",
  },
  {
    q: "What bank account and tax reporting documents does Janaseva issue after a CSR grant?",
    a: "All corporate grants disburse strictly into the registered society's current account at Axis Bank Banashankari Branch (A/c 913020019616990, IFSC UTIB0000102), accompanied by formal receipt vouchers, Form 10AC (URN AABTJ7431MF20231) and CSR-1 (CSR00078800) PDF copies, itemized fund usage summaries, and annual utilization documentation.",
  },
];

const SCHEDULE_VII_ROWS = [
  {
    line: "Daily Annadana Kitchen Grant",
    clause: "Clause (i) Nutrition & Hunger",
    scope: "3 hot meals daily plus morning cow milk (₹4,500/day)",
    benchmark: "₹1,35,000 / month",
    audit: "Kitchen vendor bills, stock register & meal logs",
  },
  {
    line: "Vidya Seva Schooling & Tuition",
    clause: "Clause (ii) Formal Education",
    scope: "State/English textbooks, uniforms, school bags & evening math tutors",
    benchmark: "₹87,500 / quarter",
    audit: "Fee receipts, tuition attendance & stationery invoices",
  },
  {
    line: "Monthly Ration Pantry Support",
    clause: "Clause (i) Malnutrition Care",
    scope: "Staple rice, toor dal, seasonal fruit, cooking oil & dairy pantry",
    benchmark: "₹25,000 / batch",
    audit: "Vendor GST invoices & storage stock ledger",
  },
  {
    line: "Digital Learning & Lab Kits",
    clause: "Clause (ii) Vocational Literacy",
    scope: "Desktop workstations, coding literacy worksheets & internet upkeep",
    benchmark: "₹60,000 / cycle",
    audit: "Asset register tagging & lab learning snapshots",
  },
  {
    line: "Preventive Arogya Health Camp",
    clause: "Clause (i) Preventive Care",
    scope: "Pediatric dental, vision, deworming checks & iron supplements",
    benchmark: "₹25,000 / half-year",
    audit: "Doctor clinic summaries & medicine bills",
  },
];

export default function CorporateCsrPartnershipsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${ARTICLE_URL}#article`,
        headline: "Corporate CSR Partnerships With Verified Bangalore NGOs",
        description:
          "How Indian companies fund verified child welfare NGOs in Bangalore under Section 135, Schedule VII, MCA Form CSR-1, and Section 80G compliance.",
        image: `${SITE.url}${HERO_IMAGE}`,
        datePublished: "2026-12-16T11:30:00+05:30",
        dateModified: "2026-12-24T16:00:00+05:30",
        inLanguage: "en-IN",
        author: {
          "@type": "Person",
          "@id": `${SITE.url}/about/sunita-bai#person`,
          name: "Sunita Bai",
          jobTitle: "Head Caregiver & Matron",
          url: `${SITE.url}/about/sunita-bai`,
          worksFor: {
            "@type": "Organization",
            "@id": `${SITE.url}/#organization`,
            name: SITE.name,
            url: SITE.url,
          },
        },
        publisher: {
          "@type": "NGO",
          "@id": `${SITE.url}/#organization`,
          name: SITE.name,
          url: SITE.url,
          logo: {
            "@type": "ImageObject",
            url: `${SITE.url}/logo/janaseva-logo.png`,
          },
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${ARTICLE_URL}#webpage`,
          url: ARTICLE_URL,
          name: "Corporate CSR Partnerships With Verified Bangalore NGOs",
          speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: ["h1", ".key-summary", ".speakable-summary"],
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Stories & Journal", item: `${SITE.url}/stories` },
          { "@type": "ListItem", position: 3, name: "Corporate CSR Partnerships", item: ARTICLE_URL },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: CSR_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs
        items={[
          { label: "Stories & Journal", href: "/stories" },
          { label: "Corporate CSR Partnerships" },
        ]}
      />

      <PageHero
        eyebrow="MCA Form CSR-1 · Updated December 2026"
        title="Corporate CSR Partnerships With Verified Bangalore NGOs"
        lead="How Indian corporate teams verify Form CSR-1, Section 12AA, Form 10AC 80G, and Karnataka JJ Act Form 28 safeguarding before disbursing Schedule VII grants."
      />

      <Section tone="cream" className="py-10 md:py-14">
        <Container className="max-w-4xl space-y-8">
          <div className="overflow-hidden rounded-3xl shadow-md ring-1 ring-teal-900/10">
            <Image
              src={HERO_IMAGE}
              alt="Corporate CSR compliance binder and grant audit review in Bangalore"
              width={1200}
              height={675}
              priority
              className="w-full h-auto object-cover"
            />
          </div>

          <div className="key-summary speakable-summary bg-[#042825] text-white p-6 md:p-8 rounded-3xl shadow-lg border border-emerald-800">
            <span className="inline-block px-3 py-1 bg-amber-400 text-stone-900 text-xs font-bold rounded-full mb-3 uppercase tracking-wider">
              Quick Answer
            </span>
            <p className="text-sm md:text-base text-stone-100 leading-relaxed">
              Indian companies qualifying under Section 135 of the Companies Act, 2013 must spend at least 2% of three-year average net profits on approved Schedule VII projects, and partnering with a residential children&apos;s home in Bangalore requires verifying <strong>MCA Form CSR-1</strong>, <strong>Section 12AA/12AB</strong> and <strong>Section 80G</strong> approvals, <strong>Karnataka Juvenile Justice Act Form 28</strong> licensing, and <strong>Form CSR-2</strong> audit readiness. Disbursing grants directly into the society&apos;s audited bank account ensures clean compliance while funding daily nutrition, formal education, and preventive care for orphaned children.
            </p>
          </div>

          <article className="bg-white rounded-3xl p-6 md:p-10 border border-stone-200 shadow-sm space-y-10 text-stone-800 leading-relaxed">
            <p>
              Corporate boards across Bengaluru&apos;s technology parks and industrial corridors face a familiar challenge every financial year. Finance teams know how much budget Section 135 allocates, yet identifying a local implementing agency that passes strict legal, child safeguarding, and Chartered Accountant utilization scrutiny takes far longer than expected. Many companies default to massive national aggregators simply because verifying small grassroots shelters feels time-consuming, even when leadership wants employees to witness real neighborhood impact within thirty minutes of their office campus. Understanding the exact legal filters turns CSR selection into a fast, auditable process that keeps boards protected and transforms children&apos;s daily lives across Karnataka.
            </p>

            <section className="border-t border-stone-100 pt-8 space-y-4">
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#042825]">
                Which Indian Companies Must Follow Section 135 CSR Rules?
              </h2>
              <p>
                Under Section 135(1) of the Companies Act, 2013, any private, public, or foreign subsidiary company in India meeting <strong>₹500 crore net worth</strong>, <strong>₹1,000 crore turnover</strong>, or <strong>₹5 crore net profit</strong> in the immediately preceding financial year must allocate at least <strong>2%</strong> of its average net profits from the last three years toward Schedule VII social programs. Companies whose annual CSR spending obligation doesn&apos;t exceed <strong>₹50 lakh</strong> don&apos;t need a separate board CSR committee under Section 135(9), letting the Board of Directors discharge those duties directly.
              </p>
              <div className="overflow-hidden rounded-2xl border border-stone-200">
                <Image
                  src="/media/stories/corporate-csr/section-135-csr-threshold-calculator.avif"
                  alt="csr child welfare partnership bangalore ngo"
                  width={1200}
                  height={675}
                  className="w-full h-auto object-cover"
                />
              </div>
              <p>
                Triggering even one of those three financial benchmarks brings mandatory reporting discipline into play for Bengaluru startups, mid-sized SaaS exporters, and global capability centres. A fast-growing software engineering office might have modest physical assets and revenue well below ₹1,000 crore, yet crossing ₹5 crore in net profit for a single year pulls the entity straight inside statutory CSR applicability for the following year. Boards sometimes overlook that rule during late-stage scaleups until statutory auditors review draft financials in August and highlight unspent project liabilities.
              </p>
              <p>
                Planning CSR allocations ahead of the March closing cycle saves finance teams from scrambling into the Unspent CSR Account transfer window. Companies with a mandatory spend under ₹50 lakh enjoy streamlined approval because full board sign-off replaces setting up a formal sub-committee, allowing agile annual grants straight to verified neighborhood implementing agencies. Even companies beneath mandatory statutory thresholds frequently run structured workplace giving programs through{" "}
                <Link href="/company-impact" className="font-semibold text-teal-900 underline underline-offset-2 hover:text-amber-700">
                  company impact giving initiatives in Bengaluru
                </Link>{" "}
                because verified Form 10AC receipts still cut taxable corporate income cleanly under Section 80G.
              </p>
              <p>
                When calculating that 2% statutory obligation, tax teams compute average net profits strictly under Section 198 of the Companies Act before income taxes, eliminating unrealized gains or one-off capital items where statutory rules require. Splitting grants across quarterly milestones rather than waiting until March 25 also gives implementing orphanages stable cash flow for monthly groceries, teacher salaries, and annual school uniform bills. Predictable quarterly disbursements help grassroots caretakers negotiate lower bulk grain prices and plan preventive dental or vision checkups without budget stress.
              </p>
            </section>

            <section className="border-t border-stone-100 pt-8 space-y-4">
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#042825]">
                How Does MCA Form CSR-1 Protect Implementing Grant Transfers?
              </h2>
              <p>
                Under Rule 4(1) of the Companies (CSR Policy) Rules, no external NGO, public trust, or registered society can receive statutory Section 135 grant funds unless it has filed <strong>Form CSR-1</strong> electronically with the Ministry of Corporate Affairs and holds an active <strong>CSR Registration Number</strong>. Before filing Form CSR-1, an implementing charity generally holds valid Section 12A or 12AB permanent tax exemption alongside active Section 80G approval.
              </p>
              <div className="overflow-hidden rounded-2xl border border-stone-200">
                <Image
                  src="/media/stories/corporate-csr/mca-form-csr1-compliance-pack.avif"
                  alt="MCA Form CSR-1 and tax exemption registration dossiers"
                  width={1200}
                  height={675}
                  className="w-full h-auto object-cover"
                />
              </div>
              <p>
                Think of Form CSR-1 as the Ministry&apos;s central gatekeeper keeping fly-by-night intermediary entities out of corporate grant ledgers. Prior to April 2021, corporate company secretaries had to stitch together heterogeneous trust deeds, handwritten bank letters, and manual declarations before trusting a charitable partner. Today, issuing any Section 135 tranche requires recording the partner&apos;s system-generated CSR Registration Number cleanly inside your board resolution and linking it later inside Form CSR-2.
              </p>
              <p>
                Never accept a forwarded PDF scan on WhatsApp as final proof when approving a new Bengaluru vendor. Your finance or secretarial team should verify every registration code directly on the Ministry of Corporate Affairs portal alongside the Income Tax portal before releasing funds. A legitimate public society keeps every credential open for public inspection so corporate reviewers don&apos;t waste weeks chasing basic compliance folders over email.
              </p>
              <p>
                At Janaseva Ashrama in Turahalli, corporate compliance officers can verify all statutory identifiers directly on our{" "}
                <Link href="/transparency" className="font-semibold text-teal-900 underline underline-offset-2 hover:text-amber-700">
                  transparency and statutory records portal
                </Link>{" "}
                before initiating board onboarding. The operational entity, {SITE.legalName}, was incorporated on 2 April 2013 and holds active MCA Form CSR-1 approval <strong>{SITE.csrNumber}</strong> (SRN-F98737448, issued 17-09-2024 via ROC-Delhi), PAN <strong>{SITE.pan}</strong>, permanent Section 12AA exemption (<code>{SITE.section12aaNumber}</code>), and Section 80G Form 10AC order <strong>{SITE.urn}</strong> (DIN {SITE.din}).
              </p>
            </section>

            <section className="border-t border-stone-100 pt-8 space-y-4">
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#042825]">
                Which Schedule VII Child Welfare Programs Qualify for CSR Spend?
              </h2>
              <p>
                Section 135 funds disbursed to a residential children&apos;s home qualify squarely under <strong>Schedule VII</strong> items (i) eradicating hunger, poverty, and malnutrition plus promoting preventive health care and safe drinking water, and (ii) promoting primary, secondary, and computer-skills education. Sponsoring core nutrition, tuition teachers, uniforms, solar water heating, or study infrastructure counts directly as eligible CSR expenditure, whereas purely celebratory or ad-hoc employee entertainment doesn&apos;t qualify.
              </p>
              <div className="overflow-hidden rounded-2xl border border-stone-200">
                <Image
                  src="/media/stories/corporate-csr/schedule-vii-nutrition-education-csr.avif"
                  alt="Schedule VII child education kits and nutritious meal support in Bangalore"
                  width={1200}
                  height={675}
                  className="w-full h-auto object-cover"
                />
              </div>
              <p>
                Translating Schedule VII legal clauses into practical project budgets makes board proposals clear and audit-proof for company secretaries. Corporate CSR funds cannot vanish into undefined general charity pools when statutory rules require project-wise categorization inside Form CSR-2 filings. Instead, structured child-care partners break annual institutional needs into clean, auditable budget modules that map one-to-one with Schedule VII outcomes and measurable beneficiary counts.
              </p>

              {/* Responsive stacked cards on mobile, standard grid on md+ (zero horizontal overflow) */}
              <div className="space-y-3 md:hidden">
                {SCHEDULE_VII_ROWS.map((row) => (
                  <div
                    key={row.line}
                    className="rounded-2xl border border-teal-900/15 bg-[#FBF7EE] p-4 space-y-1.5 text-xs"
                  >
                    <p className="font-bold text-sm text-[#042825]">{row.line}</p>
                    <p className="font-semibold text-teal-900">{row.clause}</p>
                    <p className="text-stone-700">{row.scope}</p>
                    <div className="flex justify-between pt-1 border-t border-teal-900/10">
                      <span className="text-stone-600">Benchmark:</span>
                      <strong className="text-[#042825]">{row.benchmark}</strong>
                    </div>
                    <p className="text-stone-600">
                      <strong>Audit proof:</strong> {row.audit}
                    </p>
                  </div>
                ))}
              </div>

              <div className="hidden md:block">
                <table className="w-full border-collapse rounded-2xl overflow-hidden text-left text-sm ring-1 ring-stone-200">
                  <thead className="bg-[#042825] text-white">
                    <tr>
                      <th className="p-3 font-semibold">Schedule VII Program Line</th>
                      <th className="p-3 font-semibold">Legal Clause</th>
                      <th className="p-3 font-semibold">Scope for 25 Resident Boys</th>
                      <th className="p-3 font-semibold">Cost Benchmark</th>
                      <th className="p-3 font-semibold">Audit Deliverable</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 bg-white">
                    {SCHEDULE_VII_ROWS.map((row) => (
                      <tr key={row.line} className="hover:bg-[#FBF7EE]/70">
                        <td className="p-3 font-semibold text-[#042825]">{row.line}</td>
                        <td className="p-3 text-teal-900">{row.clause}</td>
                        <td className="p-3 text-stone-700">{row.scope}</td>
                        <td className="p-3 font-bold text-[#042825]">{row.benchmark}</td>
                        <td className="p-3 text-stone-600">{row.audit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p>
                Structuring grants around fixed modules like quarterly Vidya Seva tuition or a half-year preventive medical camp solves two real operational headaches at once. First, your CSR committee gets exact line-item budgets verified against operational accounting rules before passing a board resolution. Second, your employees can visit the Turahalli campus on scheduled weekends through{" "}
                <Link href="/corporate" className="font-semibold text-teal-900 underline underline-offset-2 hover:text-amber-700">
                  corporate CSR partnership programs at Janaseva Ashrama
                </Link>{" "}
                to mentor boys in English, science, computer spreadsheets, or chess without disrupting mandatory school schedules.
              </p>
            </section>

            <section className="border-t border-stone-100 pt-8 space-y-4">
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#042825]">
                Why Must Due Diligence Check Karnataka Juvenile Justice Licensing Too?
              </h2>
              <p>
                Funding an Indian orphanage involves higher legal responsibility than funding an adult food drive because minor residents fall strictly under child-protection law. Beyond MCA Form CSR-1 and three years of audited financial statements (balance sheets and ITR-7 filings), corporate CSR teams must inspect <strong>Form 28 registration under Section 41(1) of the Juvenile Justice (Care and Protection of Children) Act, 2015</strong> issued by Karnataka&apos;s Directorate of Child Protection, alongside staff safeguarding clearances and facility safety standards.
              </p>
              <div className="overflow-hidden rounded-2xl border border-stone-200">
                <Image
                  src="/media/stories/corporate-csr/jj-act-facility-due-diligence.avif"
                  alt="Residential caregiver mentorship and safeguarding oversight at Janaseva Ashrama Bangalore"
                  width={1200}
                  height={675}
                  className="w-full h-auto object-cover"
                />
              </div>
              <p>
                Financial compliance paperwork never guarantees what actually happens inside a residential hostel when auditors aren&apos;t watching. Unlicensed children&apos;s homes operating without Karnataka state supervision risk sudden government closure, exposing partnering corporations to severe reputational and legal fallout even when the trust held a valid tax exemption number. Insisting on Form 28 verification ensures a licensed superintendent, fixed boy-capacity caps, regulated diet charts, and periodic district inspection reports remain active behind every grant rupee.
              </p>
              <ol className="list-decimal pl-5 space-y-2 text-stone-700">
                <li>
                  <strong>Statutory Licensing &amp; Governance:</strong> Inspect original Karnataka Form 28 Certificate <strong>{SITE.jjActNumber}</strong> (valid through 26 March 2030 for 25 resident boys ages 7 to 18) alongside trustee identity disclosures checking zero conflict of interest.
                </li>
                <li>
                  <strong>Financial Controls &amp; Bank Hygiene:</strong> Confirm 3 years of signed audits and mandate NEFT/RTGS wire transfers strictly into {SITE.bankDetails.bankName} {SITE.bankDetails.branch} Branch Account No. <strong>{SITE.bankDetails.accountNumber}</strong> (IFSC <strong>{SITE.bankDetails.ifscCode}</strong>), never personal accounts.
                </li>
                <li>
                  <strong>Health, Water &amp; Kitchen Hygiene:</strong> Walk through the morning cooking kitchen, UV drinking water station, sleeping dormitories, fire safety points, and storage shelves to confirm nutritious daily meal prep.
                </li>
                <li>
                  <strong>Child Safeguarding &amp; Privacy Rules:</strong> Review clear written policies barring intrusive photography or personal background interviews with resident minors, requiring visitor ID checks and supervised communal spaces.
                </li>
              </ol>
              <p>
                Completing a single ninety-minute morning walk-through at Turahalli answers every operational question a board risk committee could ask. Seeing stainless-steel dining halls, structured morning yoga from 6:15 AM, formal school departures at 8:30 AM, and volunteer-led evening study hours between 6:15 PM and 8:15 PM replaces abstract grant reports with firsthand confidence. You&apos;ll also notice immediately how lean caregiver supervision under Head Caregiver{" "}
                <Link href="/about/sunita-bai" className="font-semibold text-teal-900 underline underline-offset-2 hover:text-amber-700">
                  Sunita Bai and resident staff
                </Link>{" "}
                keeps administrative overhead minimal so funding feeds books, milk, and teachers rather than office bloat.
              </p>
            </section>

            <section className="border-t border-stone-100 pt-8 space-y-4">
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#042825]">
                What Audit Proof Do Form CSR-2 and Form 10BE Require?
              </h2>
              <p>
                After transferring CSR funds, your company secretary and statutory auditor need <strong>Form CSR-2</strong> project schedules, a <strong>Chartered Accountant signed Utilization Certificate</strong>, project expense invoices, and official tax documentation matching <strong>Section 80G Form 10BD/Form 10BE</strong> where applicable. Collecting clean project reports during execution makes annual <strong>AOC-4</strong> and <strong>Form CSR-2</strong> filings straightforward without stressful year-end reconciliation chases.
              </p>
              <div className="overflow-hidden rounded-2xl border border-stone-200">
                <Image
                  src="/media/stories/corporate-csr/form-csr2-utilization-reporting.avif"
                  alt="Evening study hall and supervised academic impact verification at Janaseva Ashrama"
                  width={1200}
                  height={675}
                  className="w-full h-auto object-cover"
                />
              </div>
              <p>
                Indian corporate law treats CSR expenditure differently from simple commercial tax deductions, so finance teams must align tax and secretarial rules carefully. In general income tax computation under Section 37 of the Income Tax Act, statutory CSR expenditure itself isn&apos;t deductible as a business expense, whereas qualifying gifts made under specific structures may still interact with Section 80G deductions when verified statutory conditions under the Act are met (always confirm final corporate tax schedule treatment with your Statutory Auditor before adjusting return schedules). Even when strictly claiming only Section 135 statutory spend without an 80G tax rebate, keeping transparent utilization records prevents Ministry show-cause queries.
              </p>
              <p>
                Remember how{" "}
                <Link href="/stories/section-80g-tax-rules-charity-donations-india" className="font-semibold text-teal-900 underline underline-offset-2 hover:text-amber-700">
                  Section 80G tax compliance rules in India
                </Link>{" "}
                connect cash controls and electronic donor filings cleanly to your corporate accounts. Never authorize petty-cash transfers above ₹2,000 or unstructured in-kind vendor reimbursements paid directly by employees when executing CSR budgets unless explicitly governed by your board-approved policy. Funneling grant tranches straight through corporate RTGS/NEFT into the registered society&apos;s current account leaves an unambiguous UTR number linking your invoice voucher, your utilization certificate, your board report, and the partner charity&apos;s audited ledger.
              </p>
              <p>
                Clear partnership agreements protect both your company and the children&apos;s home throughout the grant year. Define quarterly reporting deliverables upfront inside your CSR agreement: opening fund receipt acknowledgment, itemized food and schooling invoices grouped by Schedule VII sub-head, brief anonymized progress summaries (respecting child identity privacy), and a final Chartered Accountant stamped Utilization Certificate within thirty days of year-end close. Once documented cleanly, uploading project disclosures into <strong>Form CSR-2</strong> alongside Form AOC-4 turns into a routine fifteen-minute corporate filing task rather than an audit bottleneck.
              </p>
            </section>

            <section className="border-t border-stone-100 pt-8 space-y-6">
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#042825]">
                Launching a Verified CSR Partnership or Team Giving Drive
              </h2>
              <p>
                Starting a compliant CSR engagement in Bengaluru begins with two practical steps: verify the organization&apos;s Form CSR-1, Form 28 JJ Act, Section 12AA, and Form 10AC 80G folders on record, then map one clear Schedule VII project budget (such as quarterly student tuition, monthly food rations, or annual healthcare camps) tied to defined utilization milestones. Whether your company commits an annual institutional grant or organizes team-matched giving alongside weekend tutoring, direct accountability keeps every rupee working inside the home.
              </p>
              <p>
                If your Bengaluru CSR committee or HR volunteering team would like to inspect registration certificates, tour the Turahalli campus between 10:00 AM and 6:00 PM IST, or establish a direct quarterly grant, review our{" "}
                <Link href="/corporate" className="font-semibold text-teal-900 underline underline-offset-2 hover:text-amber-700">
                  corporate CSR partnership page
                </Link>{" "}
                or read our{" "}
                <Link href="/stories/sponsor-meals-orphanage-bangalore-guide" className="font-semibold text-teal-900 underline underline-offset-2 hover:text-amber-700">
                  Bangalore orphanage meal sponsorship guide
                </Link>{" "}
                for immediate operational cost details. You can also connect directly with Janaseva Ashrama&apos;s administrative desk via <strong>+91 99803 59595</strong> or <strong>{SITE.email}</strong> to request a full statutory compliance pack before your next board meeting. Below are crisp answers to the five compliance questions Indian corporate teams raise most often.
              </p>

              <div className="space-y-4 pt-2">
                {CSR_FAQS.map((faq) => (
                  <div
                    key={faq.q}
                    className="rounded-2xl bg-[#FBF7EE] p-5 border border-teal-900/10"
                  >
                    <h3 className="font-serif text-base md:text-lg font-bold text-[#042825]">
                      {faq.q}
                    </h3>
                    <p className="mt-2 text-sm text-stone-700 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </section>
          </article>

          <div className="rounded-3xl bg-[#042825] text-white p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                MCA CSR-1 ({SITE.csrNumber}) · JJ Act {SITE.jjActNumber}
              </span>
              <h3 className="font-serif text-xl md:text-2xl font-bold mt-1">
                Schedule a Bengaluru CSR Due-Diligence Walk-Through
              </h3>
              <p className="text-xs md:text-sm text-stone-200 mt-1 max-w-xl">
                Review original statutory certificates in person or start verified corporate team giving on Janaseva Ashrama&apos;s CSR desk.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/corporate"
                className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-stone-950 hover:bg-amber-300 transition shadow"
              >
                Explore CSR Partnerships &rarr;
              </Link>
              <Link
                href="/transparency"
                className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
              >
                Verify Certificates
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
