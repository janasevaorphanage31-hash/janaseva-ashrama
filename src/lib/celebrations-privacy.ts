export interface PublicCelebrationsSummary {
  celebrations: [];
  privacyProtected: true;
  summary: {
    upcomingConfirmedCount: number;
    celebratedCount: number;
  };
}

/**
 * Strip all individual donor/celebrant booking records, statuses, and references
 * from the public /api/celebrations feed so only safe aggregate totals are exposed.
 */
export function buildPublicCelebrationsSummary(input?: {
  upcomingConfirmedCount?: unknown;
  celebratedCount?: unknown;
}): PublicCelebrationsSummary {
  const upcomingRaw = Number(input?.upcomingConfirmedCount ?? 0);
  const celebratedRaw = Number(input?.celebratedCount ?? 0);
  return {
    celebrations: [],
    privacyProtected: true,
    summary: {
      upcomingConfirmedCount: Number.isFinite(upcomingRaw) && upcomingRaw > 0 ? Math.floor(upcomingRaw) : 0,
      celebratedCount: Number.isFinite(celebratedRaw) && celebratedRaw > 0 ? Math.floor(celebratedRaw) : 0,
    },
  };
}
