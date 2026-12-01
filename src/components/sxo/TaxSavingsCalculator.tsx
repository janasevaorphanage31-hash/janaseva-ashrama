"use client";

import { useState } from "react";
import Link from "next/link";
import { calculateTaxBenefit, formatINR, FORM_10AC, SITE } from "@/lib/site";

const PRESET_AMOUNTS = [
  { amt: 700, label: "₹700", tag: "Birthday Song" },
  { amt: 1500, label: "₹1,500", tag: "Cake / Breakfast" },
  { amt: 2500, label: "₹2,500", tag: "25 Boys Lunch" },
  { amt: 4500, label: "₹4,500", tag: "Full Day Meals" },
  { amt: 7500, label: "₹7,500", tag: "Special Feast" },
  { amt: 9600, label: "₹9,600", tag: "3 Boys 1-Yr Edu" },
];

const TAX_SLABS = [
  { rate: 10, label: "10% Slab" },
  { rate: 20, label: "20% Slab" },
  { rate: 30, label: "30% Individual" },
  { rate: 25.17, label: "25.17% Corporate" },
];

/**
 * Interactive Section 80G tax-savings estimator powered by `calculateTaxBenefit`.
 * Reduces donor hesitation by showing 50% deduction and net effective cost before checkout.
 */
export function TaxSavingsCalculator({
  defaultAmount = 2500,
  id = "tax-calculator",
}: {
  defaultAmount?: number;
  id?: string;
}) {
  const [amountInput, setAmountInput] = useState<string>(String(defaultAmount));
  const [taxRate, setTaxRate] = useState<number>(30);

  const numericAmount = Math.max(0, Math.min(10000000, Number(amountInput) || 0));
  const breakdown = calculateTaxBenefit(numericAmount, taxRate);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="rounded-3xl bg-gradient-to-br from-teal-950 via-teal-900 to-teal-950 p-5 sm:p-8 text-white shadow-lg ring-1 ring-white/10"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 border border-gold/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold">
            Section 80G &amp; CSR Tax Savings Estimator
          </span>
          <h2 id={`${id}-heading`} className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
            Calculate Your Effective Donation Cost After 80G Tax Relief
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-white/75 leading-relaxed">
            Donations to {SITE.legalName} (Form 10AC URN <span className="font-mono text-gold">{FORM_10AC.urn}</span>) qualify for 50% deduction under Section 80G of the Income Tax Act.
          </p>
        </div>

        <div className="rounded-2xl bg-white/10 px-4 py-2.5 text-xs border border-white/15 shrink-0">
          <p className="text-[10px] uppercase tracking-wider text-gold font-bold">PAN &amp; Approval</p>
          <p className="font-mono font-bold text-white mt-0.5">{FORM_10AC.pan}</p>
          <p className="text-[10px] text-emerald-300 mt-0.5">DIN: {FORM_10AC.din}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
        {/* Controls */}
        <div className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gold mb-2.5">
              1. Pick a Sponsorship Preset or Enter Custom Amount
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PRESET_AMOUNTS.map((p) => {
                const active = numericAmount === p.amt;
                return (
                  <button
                    key={p.amt}
                    type="button"
                    onClick={() => setAmountInput(String(p.amt))}
                    className={`focus-ring rounded-xl px-3 py-2.5 text-left transition cursor-pointer border ${
                      active
                        ? "bg-saffron border-saffron text-white shadow-md"
                        : "bg-white/10 border-white/15 text-white hover:bg-white/20"
                    }`}
                  >
                    <p className="text-sm font-extrabold">{p.label}</p>
                    <p className={`text-[10px] ${active ? "text-white/95" : "text-white/70"}`}>{p.tag}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-3.5 py-2">
              <label htmlFor={`${id}-amount`} className="text-sm font-bold text-gold shrink-0">
                Custom ₹
              </label>
              <input
                id={`${id}-amount`}
                type="number"
                min={10}
                step={50}
                inputMode="numeric"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full bg-transparent pr-2 text-base font-bold text-white placeholder-white/50 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                placeholder="Enter amount in INR"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gold mb-2">
              2. Select Your Applicable Income Tax Slab
            </p>
            <div className="flex flex-wrap gap-2">
              {TAX_SLABS.map((slab) => {
                const active = taxRate === slab.rate;
                return (
                  <button
                    key={slab.rate}
                    type="button"
                    onClick={() => setTaxRate(slab.rate)}
                    className={`focus-ring rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer border ${
                      active
                        ? "bg-gold border-gold text-teal-950"
                        : "bg-white/10 border-white/15 text-white hover:bg-white/20"
                    }`}
                  >
                    {slab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Result Breakdown Card */}
        <div className="rounded-2xl bg-white text-teal-950 p-5 sm:p-6 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-teal-900/10 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-900/60">
              Instant 80G Breakdown
            </span>
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
              {taxRate}% Tax Bracket
            </span>
          </div>

          <dl className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-teal-950/75">Contribution Amount</dt>
              <dd className="font-bold text-teal-950">{formatINR(breakdown.donationAmount)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-teal-950/75">50% Sec 80G Eligible Deduction</dt>
              <dd className="font-bold text-teal-900">{formatINR(breakdown.eligibleDeduction)}</dd>
            </div>
            <div className="flex items-center justify-between text-emerald-800">
              <dt className="font-semibold">Estimated Income Tax Saved</dt>
              <dd className="font-extrabold">− {formatINR(breakdown.estimatedTaxSavings)}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-teal-900/15 pt-3 text-base">
              <dt className="font-bold text-teal-950">Net Out-of-Pocket Cost</dt>
              <dd className="font-display text-2xl font-extrabold text-saffron-dark">
                {formatINR(breakdown.effectiveCost)}
              </dd>
            </div>
          </dl>

          <Link
            href={`/donate?amount=${Math.max(10, breakdown.donationAmount)}`}
            className="focus-ring block w-full rounded-xl bg-saffron px-5 py-3 text-center text-sm font-bold text-white shadow hover:bg-saffron-dark transition"
          >
            Sponsor {formatINR(breakdown.donationAmount)} With Instant 80G Receipt →
          </Link>

          <p className="text-[11px] leading-snug text-teal-950/60">
            Indicative calculation under Old Tax Regime Section 80G (50% eligible deduction, digital mode). Consult your tax advisor when filing ITR / Form 10BE.
          </p>
        </div>
      </div>
    </section>
  );
}
