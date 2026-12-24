import { HAIRSTYLES } from "@/data/hairstyles";
import { calculateAverageCostPerSuccess, calculatePercentage } from "@/features/ai-tryon/budget";
import type {
  AnalyticsDashboardReport,
  AnalyticsDatePreset,
  AnalyticsFeaturePhase,
} from "@/types/ai-tryon";

export interface RawAnalyticsEvent {
  event_id?: string;
  event_name: string;
  anonymous_visitor_id: string;
  session_id: string;
  user_id?: string | null;
  hairstyle_id?: string | null;
  feature_phase: AnalyticsFeaturePhase;
  environment: "development" | "staging" | "production";
  is_demo: boolean;
  metadata?: Record<string, unknown>;
  created_at: string; // UTC ISO
}

export interface RawGenerationRecord {
  id: string;
  user_id: string;
  hairstyle_id: string;
  hairstyle_name: string;
  status: "pending" | "processing" | "succeeded" | "failed" | "blocked";
  estimated_cost_inr: number;
  actual_cost_inr: number | null;
  duration_ms: number | null;
  created_at: string;
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Formats a UTC ISO timestamp as YYYY-MM-DD in Asia/Kolkata timezone.
 */
export function toKolkataDateString(utcIso: string): string {
  const ms = new Date(utcIso).getTime();
  if (Number.isNaN(ms)) return "1970-01-01";
  const istDate = new Date(ms + IST_OFFSET_MS);
  return istDate.toISOString().slice(0, 10);
}

/**
 * Computes UTC start/end ISO bounds corresponding to a preset in Asia/Kolkata.
 */
export function getKolkataDateRange(
  preset: AnalyticsDatePreset,
  customStart?: string,
  customEnd?: string,
  now: Date = new Date()
): { startIso: string; endIso: string } {
  const istNow = new Date(now.getTime() + IST_OFFSET_MS);
  const y = istNow.getUTCFullYear();
  const m = istNow.getUTCMonth();
  const d = istNow.getUTCDate();

  const startOfIstDayUtcMs = (year: number, month: number, day: number) =>
    Date.UTC(year, month, day, 0, 0, 0, 0) - IST_OFFSET_MS;

  const endOfTodayUtcMs =
    Date.UTC(y, m, d, 23, 59, 59, 999) - IST_OFFSET_MS;

  if (preset === "today") {
    return {
      startIso: new Date(startOfIstDayUtcMs(y, m, d)).toISOString(),
      endIso: new Date(endOfTodayUtcMs).toISOString(),
    };
  }

  if (preset === "7d") {
    return {
      startIso: new Date(startOfIstDayUtcMs(y, m, d - 6)).toISOString(),
      endIso: new Date(endOfTodayUtcMs).toISOString(),
    };
  }

  if (preset === "month") {
    return {
      startIso: new Date(startOfIstDayUtcMs(y, m, 1)).toISOString(),
      endIso: new Date(endOfTodayUtcMs).toISOString(),
    };
  }

  if (preset === "custom" && customStart && customEnd) {
    const [sy, sm, sd] = customStart.split("-").map(Number);
    const [ey, em, ed] = customEnd.split("-").map(Number);
    if (sy && sm && sd && ey && em && ed) {
      return {
        startIso: new Date(startOfIstDayUtcMs(sy, sm - 1, sd)).toISOString(),
        endIso: new Date(
          Date.UTC(ey, em - 1, ed, 23, 59, 59, 999) - IST_OFFSET_MS
        ).toISOString(),
      };
    }
  }

  // Default: last 30 days
  return {
    startIso: new Date(startOfIstDayUtcMs(y, m, d - 29)).toISOString(),
    endIso: new Date(endOfTodayUtcMs).toISOString(),
  };
}

function getHairstyleName(id: string): string {
  return HAIRSTYLES.find((h) => h.id === id)?.name || id;
}

function topSortedEntries(
  counts: Map<string, number>,
  limit = 6
): Array<{ key: string; count: number }> {
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([key, count]) => ({ key, count }));
}

export interface AggregateAnalyticsInput {
  events: RawAnalyticsEvent[];
  generations: RawGenerationRecord[];
  registeredUsers: number;
  freeCreditsAllocated: number;
  monthlyBudgetInr: number;
  preset: AnalyticsDatePreset;
  customStart?: string;
  customEnd?: string;
  includeDevAndTest?: boolean;
  now?: Date;
}

/**
 * Pure analytics aggregation engine.
 * - Excludes `development` and `staging` events from production reports unless `includeDevAndTest` is true.
 * - Excludes `is_demo = true` events from real AI generation & cost metrics.
 * - Handles zero denominators cleanly without NaN or Infinity.
 */
export function aggregateAnalyticsReport(
  input: AggregateAnalyticsInput
): AnalyticsDashboardReport {
  const now = input.now ?? new Date();
  const range = getKolkataDateRange(
    input.preset,
    input.customStart,
    input.customEnd,
    now
  );
  const startMs = new Date(range.startIso).getTime();
  const endMs = new Date(range.endIso).getTime();

  const envFilteredEvents = input.events.filter((e) =>
    input.includeDevAndTest ? true : e.environment === "production"
  );

  const inRangeEvents = envFilteredEvents.filter((e) => {
    const t = new Date(e.created_at).getTime();
    return t >= startMs && t <= endMs;
  });

  const inRangeGenerations = input.generations.filter((g) => {
    const t = new Date(g.created_at).getTime();
    return t >= startMs && t <= endMs;
  });

  // Visitor & session sets
  const allVisitors = new Set<string>();
  const returningVisitors = new Set<string>();
  const sessions = new Set<string>();
  const catalogVisitors = new Set<string>();
  const quizStarters = new Set<string>();
  const quizCompleters = new Set<string>();
  const tryOnOpeners = new Set<string>();
  const selfieUploaders = new Set<string>();
  const consentAcceptors = new Set<string>();
  const generationRequesters = new Set<string>();
  const successfulAiUsers = new Set<string>();
  const previewDownloaders = new Set<string>();
  const creditPackViewers = new Set<string>();
  const creditLimitUsers = new Set<string>();
  const directTryOnVisitors = new Set<string>();

  const hairstyleViewCounts = new Map<string, number>();
  const favoriteCounts = new Map<string, number>();
  const filterCounts = new Map<string, number>();
  const languageCounts = new Map<string, number>();
  const guideCounts = new Map<string, number>();

  let totalHairstyleViews = 0;
  let totalQuizCompletions = 0;
  let tryOnButtonClicks = 0;
  let freeCreditsConsumed = 0;

  // Daily buckets (IST date -> metrics)
  const dailyMap = new Map<
    string,
    {
      visitors: Set<string>;
      hairstyleViews: number;
      quizCompletions: number;
      aiUsers: Set<string>;
      succeeded: number;
      failed: number;
      costInr: number;
    }
  >();

  const ensureDay = (dateStr: string) => {
    let bucket = dailyMap.get(dateStr);
    if (!bucket) {
      bucket = {
        visitors: new Set(),
        hairstyleViews: 0,
        quizCompletions: 0,
        aiUsers: new Set(),
        succeeded: 0,
        failed: 0,
        costInr: 0,
      };
      dailyMap.set(dateStr, bucket);
    }
    return bucket;
  };

  // Track visitors who visited catalog/quiz prior to try-on for direct visitor detection
  const preTryOnVisitors = new Set<string>();

  for (const ev of inRangeEvents) {
    const vid = ev.anonymous_visitor_id;
    const dayStr = toKolkataDateString(ev.created_at);
    const day = ensureDay(dayStr);

    allVisitors.add(vid);
    sessions.add(ev.session_id);
    day.visitors.add(vid);

    switch (ev.event_name) {
      case "returning_visitor_detected":
        returningVisitors.add(vid);
        break;
      case "catalog_opened":
        catalogVisitors.add(vid);
        preTryOnVisitors.add(vid);
        break;
      case "hairstyle_viewed":
        totalHairstyleViews += 1;
        day.hairstyleViews += 1;
        preTryOnVisitors.add(vid);
        if (ev.hairstyle_id) {
          hairstyleViewCounts.set(
            ev.hairstyle_id,
            (hairstyleViewCounts.get(ev.hairstyle_id) ?? 0) + 1
          );
        }
        break;
      case "favorite_added":
        if (ev.hairstyle_id) {
          favoriteCounts.set(
            ev.hairstyle_id,
            (favoriteCounts.get(ev.hairstyle_id) ?? 0) + 1
          );
        }
        break;
      case "catalog_filter_used": {
        const ft = String(ev.metadata?.filter_type ?? "filter");
        const fv = String(ev.metadata?.filter_value ?? "any");
        const label = `${ft}: ${fv}`;
        filterCounts.set(label, (filterCounts.get(label) ?? 0) + 1);
        break;
      }
      case "quiz_started":
        quizStarters.add(vid);
        preTryOnVisitors.add(vid);
        break;
      case "quiz_completed":
        totalQuizCompletions += 1;
        day.quizCompletions += 1;
        quizCompleters.add(vid);
        preTryOnVisitors.add(vid);
        break;
      case "language_selected": {
        const loc = String(ev.metadata?.locale ?? "en");
        languageCounts.set(loc, (languageCounts.get(loc) ?? 0) + 1);
        break;
      }
      case "grooming_guide_viewed": {
        const slug = String(ev.metadata?.slug ?? "overview");
        guideCounts.set(slug, (guideCounts.get(slug) ?? 0) + 1);
        break;
      }
      case "try_on_button_clicked":
        tryOnButtonClicks += 1;
        break;
      case "try_on_page_opened":
        tryOnOpeners.add(vid);
        if (!preTryOnVisitors.has(vid)) {
          directTryOnVisitors.add(vid);
        }
        break;
      case "selfie_upload_completed":
        selfieUploaders.add(vid);
        break;
      case "consent_accepted":
        consentAcceptors.add(vid);
        break;
      case "ai_generation_requested":
        if (!ev.is_demo) {
          generationRequesters.add(vid);
        }
        break;
      case "ai_generation_succeeded":
        if (!ev.is_demo) {
          successfulAiUsers.add(ev.user_id || vid);
          day.aiUsers.add(ev.user_id || vid);
        }
        break;
      case "ai_generation_blocked_credits":
        creditLimitUsers.add(ev.user_id || vid);
        break;
      case "preview_downloaded":
        if (!ev.is_demo) {
          previewDownloaders.add(ev.user_id || vid);
        }
        break;
      case "free_credit_consumed":
        if (!ev.is_demo) {
          freeCreditsConsumed += 1;
        }
        break;
      case "credit_pack_viewed":
        creditPackViewers.add(vid);
        break;
      default:
        break;
    }
  }

  // Real AI generation records from PostgreSQL
  let successfulGenerations = 0;
  let failedGenerations = 0;
  let totalEstimatedCostInr = 0;
  let totalActualCostInr = 0;
  let durationSum = 0;
  let durationCount = 0;
  const aiHairstyleCounts = new Map<string, number>();

  for (const gen of inRangeGenerations) {
    const dayStr = toKolkataDateString(gen.created_at);
    const day = ensureDay(dayStr);

    if (gen.status === "succeeded" || gen.status === "failed") {
      aiHairstyleCounts.set(
        gen.hairstyle_id,
        (aiHairstyleCounts.get(gen.hairstyle_id) ?? 0) + 1
      );
      totalEstimatedCostInr += Number(gen.estimated_cost_inr || 0);
      const cost = Number(gen.actual_cost_inr ?? gen.estimated_cost_inr ?? 0);
      totalActualCostInr += cost;
      day.costInr += cost;
    }

    if (gen.status === "succeeded") {
      successfulGenerations += 1;
      day.succeeded += 1;
      successfulAiUsers.add(gen.user_id);
      day.aiUsers.add(gen.user_id);
      if (typeof gen.duration_ms === "number" && gen.duration_ms > 0) {
        durationSum += gen.duration_ms;
        durationCount += 1;
      }
    } else if (gen.status === "failed") {
      failedGenerations += 1;
      day.failed += 1;
    }
  }

  // Daily / Weekly / Monthly visitor slices from all env-filtered events
  const todayRange = getKolkataDateRange("today", undefined, undefined, now);
  const weekRange = getKolkataDateRange("7d", undefined, undefined, now);
  const monthRange = getKolkataDateRange("month", undefined, undefined, now);

  const countUniqueVisitorsIn = (sIso: string, eIso: string) => {
    const s = new Date(sIso).getTime();
    const e = new Date(eIso).getTime();
    const set = new Set<string>();
    for (const ev of envFilteredEvents) {
      const t = new Date(ev.created_at).getTime();
      if (t >= s && t <= e) set.add(ev.anonymous_visitor_id);
    }
    return set.size;
  };

  // Monthly budget remaining (always computed over current IST month)
  const monthStartMs = new Date(monthRange.startIso).getTime();
  const monthEndMs = new Date(monthRange.endIso).getTime();
  const currentMonthSpendInr = input.generations
    .filter((g) => {
      const t = new Date(g.created_at).getTime();
      return (
        t >= monthStartMs &&
        t <= monthEndMs &&
        (g.status === "succeeded" || g.status === "failed" || g.status === "processing")
      );
    })
    .reduce(
      (sum, g) => sum + Number(g.actual_cost_inr ?? g.estimated_cost_inr ?? 0),
      0
    );

  const remainingMonthlyBudgetInr = Math.max(
    0,
    Number((input.monthlyBudgetInr - currentMonthSpendInr).toFixed(2))
  );

  const completedAttempts = successfulGenerations + failedGenerations;
  const uniqueVisitorsCount = allVisitors.size;

  const languageBreakdown = topSortedEntries(languageCounts, 3).map((item) => ({
    locale: item.key,
    count: item.count,
  }));

  // Build Funnel
  const rawFunnelStages = [
    { stage: "Website Visitors", count: uniqueVisitorsCount },
    { stage: "Hairstyle Catalog Visitors", count: catalogVisitors.size },
    { stage: "Quiz Completions", count: quizCompleters.size },
    { stage: "AI Try-On Visitors", count: tryOnOpeners.size },
    { stage: "Uploaded Selfie", count: selfieUploaders.size },
    { stage: "Accepted Consent", count: consentAcceptors.size },
    { stage: "Requested Generation", count: generationRequesters.size },
    { stage: "Successful AI Preview", count: successfulAiUsers.size },
    { stage: "Downloaded Preview", count: previewDownloaders.size },
    { stage: "Viewed Credit Packs", count: creditPackViewers.size },
  ];

  const funnel = rawFunnelStages.map((item, idx) => ({
    stage: item.stage,
    uniqueUsers: item.count,
    conversionFromPreviousPct:
      idx === 0
        ? item.count > 0
          ? 100
          : 0
        : calculatePercentage(item.count, rawFunnelStages[idx - 1].count),
    conversionFromStartPct: calculatePercentage(item.count, uniqueVisitorsCount),
  }));

  const sortedDates = Array.from(dailyMap.keys()).sort();

  const dailyVisitorsChart = sortedDates.map((date) => {
    const b = dailyMap.get(date)!;
    return {
      date,
      visitors: b.visitors.size,
      uniqueAiUsers: b.aiUsers.size,
    };
  });

  const dailyAiExpenditureChart = sortedDates.map((date) => ({
    date,
    costInr: Number(dailyMap.get(date)!.costInr.toFixed(2)),
  }));

  const dailyExportRows = sortedDates.map((date) => {
    const b = dailyMap.get(date)!;
    return {
      date,
      uniqueVisitors: b.visitors.size,
      hairstyleViews: b.hairstyleViews,
      quizCompletions: b.quizCompletions,
      uniqueAiUsers: b.aiUsers.size,
      successfulGenerations: b.succeeded,
      failedGenerations: b.failed,
      aiCostInr: Number(b.costInr.toFixed(2)),
      conversionRatePct: calculatePercentage(b.aiUsers.size, b.visitors.size),
    };
  });

  return {
    timezone: "Asia/Kolkata",
    dateRange: {
      startIso: range.startIso,
      endIso: range.endIso,
      preset: input.preset,
    },
    overview: {
      totalVisitors: sessions.size,
      uniqueVisitors: uniqueVisitorsCount,
      registeredUsers: input.registeredUsers,
      returningVisitors: returningVisitors.size,
      totalHairstyleViews,
      quizCompletions: totalQuizCompletions,
      uniqueAiTryOnUsers: successfulAiUsers.size,
      successfulAiGenerations: successfulGenerations,
      totalAiOperatingCostInr: Number(totalActualCostInr.toFixed(2)),
      remainingMonthlyBudgetInr,
      monthlyBudgetInr: input.monthlyBudgetInr,
    },
    phase1: {
      dailyVisitors: countUniqueVisitorsIn(todayRange.startIso, todayRange.endIso),
      weeklyVisitors: countUniqueVisitorsIn(weekRange.startIso, weekRange.endIso),
      monthlyVisitors: countUniqueVisitorsIn(monthRange.startIso, monthRange.endIso),
      mostViewedHairstyles: topSortedEntries(hairstyleViewCounts).map((i) => ({
        id: i.key,
        name: getHairstyleName(i.key),
        count: i.count,
      })),
      mostFavoritedHairstyles: topSortedEntries(favoriteCounts).map((i) => ({
        id: i.key,
        name: getHairstyleName(i.key),
        count: i.count,
      })),
      mostUsedFilters: topSortedEntries(filterCounts).map((i) => ({
        filter: i.key,
        count: i.count,
      })),
      quizCompletionRate: calculatePercentage(
        quizCompleters.size,
        quizStarters.size
      ),
      mostPopularLanguage: languageBreakdown[0]?.locale ?? "en",
      languageBreakdown,
      mostViewedGuides: topSortedEntries(guideCounts).map((i) => ({
        slug: i.key,
        count: i.count,
      })),
      tryOnButtonClicks,
    },
    phase2: {
      uniqueTryOnOpeners: tryOnOpeners.size,
      uniqueSuccessfulAiUsers: successfulAiUsers.size,
      totalGenerationRequests: inRangeGenerations.length,
      successfulGenerations,
      failedGenerations,
      generationSuccessRate: calculatePercentage(
        successfulGenerations,
        completedAttempts
      ),
      freeCreditsAllocated: input.freeCreditsAllocated,
      freeCreditsConsumed,
      mostRequestedAiHairstyles: topSortedEntries(aiHairstyleCounts).map((i) => ({
        id: i.key,
        name: getHairstyleName(i.key),
        count: i.count,
      })),
      averageGenerationTimeMs:
        durationCount > 0 ? Math.round(durationSum / durationCount) : 0,
      averageCostPerSuccessInr: calculateAverageCostPerSuccess(
        totalActualCostInr,
        successfulGenerations
      ),
      totalEstimatedCostInr: Number(totalEstimatedCostInr.toFixed(2)),
      totalActualCostInr: Number(totalActualCostInr.toFixed(2)),
      previewDownloaders: previewDownloaders.size,
      aiDownloadRate: calculatePercentage(
        previewDownloaders.size,
        successfulAiUsers.size
      ),
      aiAdoptionRate: calculatePercentage(
        successfulAiUsers.size,
        uniqueVisitorsCount
      ),
      creditLimitReachedUsers: creditLimitUsers.size,
      directTryOnVisitors: directTryOnVisitors.size,
    },
    funnel,
    charts: {
      dailyVisitors: dailyVisitorsChart,
      dailyAiExpenditure: dailyAiExpenditureChart,
      successVsFailed: {
        succeeded: successfulGenerations,
        failed: failedGenerations,
      },
    },
    dailyExportRows,
  };
}

/**
 * Generates an aggregated CSV string with zero PII (no emails, selfies, or user IDs).
 */
export function buildAnalyticsCsv(report: AnalyticsDashboardReport): string {
  const headers = [
    "Date (IST)",
    "Unique Visitors",
    "Hairstyle Views",
    "Quiz Completions",
    "Unique AI Users",
    "Successful AI Generations",
    "Failed AI Generations",
    "AI Cost (INR)",
    "AI Conversion Rate (%)",
  ];

  const rows = report.dailyExportRows.map((r) => [
    r.date,
    r.uniqueVisitors,
    r.hairstyleViews,
    r.quizCompletions,
    r.uniqueAiUsers,
    r.successfulGenerations,
    r.failedGenerations,
    r.aiCostInr.toFixed(2),
    r.conversionRatePct.toFixed(1),
  ]);

  return [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
}
