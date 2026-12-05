import type { Metadata } from "next";
import { CinematicHero } from "@/components/CinematicHero";
import { HorizontalMovingReel } from "@/components/HorizontalMovingReel";
import { HomeSectionsHub } from "@/components/HomeSectionsHub";
import { HomeAioSxoSection } from "@/components/sxo/HomeAioSxoSection";
import { Track } from "@/components/Track";
import {
  getDocuments,
  getMetrics,
  getTodayUpdates,
  getVerifiedPlatformTotals,
  getApprovedMedia,
} from "@/lib/content";
import { getSiteContentMap } from "@/lib/site-content";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    absolute: "Janaseva Ashrama: Verified Orphanage & 80G Charity NGO in Bangalore",
  },
  description:
    "Support 25 orphaned & vulnerable boys (ages 7–18) at Janaseva Ashrama, Turahalli, Bengaluru. Govt JJ Act (KA18CH0242) registered children's home offering Section 80G Form 10AC tax-exempt Annadana meals, birthday celebrations & school kits.",
  keywords: [
    "best ngo in bangalore",
    "verified orphanage in bangalore",
    "janaseva ashrama bangalore",
    "donate to orphanage bangalore",
    "annadana meal sponsorship bangalore",
    "celebrate birthday in orphanage bangalore",
    "80g tax exemption ngo karnataka",
    "csr partner ngo bangalore",
  ],
  alternates: {
    canonical: SITE.url,
  },
};

export const revalidate = 300;

export default async function Home() {
  const [updates, docs, metrics, totals, siteContent, approvedMedia] = await Promise.all([
    getTodayUpdates(),
    getDocuments(),
    getMetrics(),
    getVerifiedPlatformTotals(),
    getSiteContentMap(),
    getApprovedMedia(),
  ]);

  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/media/poster-mobile.webp?v=2"
        type="image/webp"
        media="(max-width: 767px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/media/poster-desktop.webp?v=2"
        type="image/webp"
        media="(min-width: 768px)"
        fetchPriority="high"
      />
      <Track event="visit" meta={{ page: "home" }} />

      {/* 1. Cinematic Opening (Awareness & Emotional Hook: 25 Boys Residential Orphanage) */}
      <CinematicHero content={siteContent} />

      {/* 2. Life in Motion at Janaseva Ashrama (A Day in the Life of 25 Orphaned Boys in Bengaluru) */}
      <HorizontalMovingReel />

      {/* 3. Organized Vertical Sections Hub (Drastically Cuts Mobile Scrolling Time & Gives App-Like Multi-Section Navigation) */}
      <HomeSectionsHub
        updates={updates}
        docs={docs}
        metrics={metrics}
        totals={totals}
        siteContent={siteContent}
        approvedMedia={approvedMedia}
      />

      {/* 4. Pure SSR AIO + SXO Quick Overview, Intent Router, Comparison Table & 80G Calculator */}
      <HomeAioSxoSection />
    </>
  );
}
