import type { RawAnalyticsEvent } from "@/features/analytics/aggregation";

const MAX_DEV_EVENTS = 1000;

declare global {
  var __hairmatchDevAnalyticsEvents: RawAnalyticsEvent[] | undefined;
}

export function pushDevAnalyticsEvent(event: RawAnalyticsEvent): void {
  if (!globalThis.__hairmatchDevAnalyticsEvents) {
    globalThis.__hairmatchDevAnalyticsEvents = [];
  }
  globalThis.__hairmatchDevAnalyticsEvents.push(event);
  if (globalThis.__hairmatchDevAnalyticsEvents.length > MAX_DEV_EVENTS) {
    globalThis.__hairmatchDevAnalyticsEvents.shift();
  }
}

export function getDevAnalyticsEvents(): RawAnalyticsEvent[] {
  return globalThis.__hairmatchDevAnalyticsEvents ?? [];
}
