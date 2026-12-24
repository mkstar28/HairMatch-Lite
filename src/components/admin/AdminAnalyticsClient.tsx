"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Download, ShieldAlert, Sliders } from "lucide-react";
import { SimpleBarChart, SimpleLineChart } from "@/components/admin/SimpleCharts";
import type {
  AnalyticsDashboardReport,
  AnalyticsDatePreset,
} from "@/types/ai-tryon";

const PRESETS: Array<{ id: AnalyticsDatePreset; label: string }> = [
  { id: "today", label: "Today" },
  { id: "7d", label: "Last 7 Days" },
  { id: "30d", label: "Last 30 Days" },
  { id: "month", label: "This Month" },
  { id: "custom", label: "Custom" },
];

export function AdminAnalyticsClient() {
  const [preset, setPreset] = useState<AnalyticsDatePreset>("30d");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [report, setReport] = useState<AnalyticsDashboardReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ preset });
      if (preset === "custom" && customStart && customEnd) {
        params.set("start", customStart);
        params.set("end", customEnd);
      }
      const res = await fetch(`/api/admin/analytics?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Could not load analytics report.");
        return;
      }
      setReport((await res.json()) as AnalyticsDashboardReport);
    } finally {
      setLoading(false);
    }
  }, [preset, customStart, customEnd]);

  useEffect(() => {
    if (preset === "custom" && (!customStart || !customEnd)) return;
    void loadReport();
  }, [loadReport, preset, customStart, customEnd]);

  const exportCsvUrl = (() => {
    const params = new URLSearchParams({ preset, format: "csv" });
    if (preset === "custom" && customStart && customEnd) {
      params.set("start", customStart);
      params.set("end", customEnd);
    }
    return `/api/admin/analytics?${params.toString()}`;
  })();

  const budgetConsumedPct = report
    ? Math.min(
        100,
        Math.round(
          ((report.overview.monthlyBudgetInr -
            report.overview.remainingMonthlyBudgetInr) /
            Math.max(1, report.overview.monthlyBudgetInr)) *
            100
        )
      )
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Controls */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-charcoal-950">
            Analytics &amp; Business Metrics
          </h1>
          <p className="mt-1 text-xs text-stone-600 sm:text-sm">
            Reporting timezone: Asia/Kolkata (IST). Anonymous visitor counts are
            estimates based on browser storage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/ai-usage"
            className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3.5 py-2 text-xs font-semibold text-charcoal-900 hover:border-gold-400"
          >
            <Sliders className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
            AI Kill Switch &amp; Limits
          </Link>
          <a
            href={exportCsvUrl}
            data-testid="export-csv-btn"
            className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal-950 px-4 py-2 text-xs font-semibold text-gold-300 hover:bg-charcoal-800"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </a>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl border border-cream-200 bg-white p-3 shadow-sm">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPreset(p.id)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              preset === p.id
                ? "bg-charcoal-950 text-gold-300"
                : "bg-cream-50 text-charcoal-800 hover:bg-cream-100"
            }`}
          >
            {p.label}
          </button>
        ))}

        {preset === "custom" && (
          <div className="flex flex-wrap items-center gap-2 pl-2">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              aria-label="Start date"
              className="rounded-lg border border-cream-300 px-2.5 py-1 text-xs"
            />
            <span className="text-xs text-stone-500">to</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              aria-label="End date"
              className="rounded-lg border border-cream-300 px-2.5 py-1 text-xs"
            />
          </div>
        )}
      </div>

      {loading ? (
        <p className="mt-10 text-sm text-stone-500">Loading analytics…</p>
      ) : error || !report ? (
        <div className="mt-8 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{error || "Report unavailable."}</p>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {/* Overview */}
          <section>
            <h2 className="font-display text-xl font-bold text-charcoal-950">
              Overview
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {[
                { label: "Total Sessions", value: report.overview.totalVisitors },
                { label: "Unique Visitors", value: report.overview.uniqueVisitors },
                { label: "Registered Users", value: report.overview.registeredUsers },
                { label: "Returning Visitors", value: report.overview.returningVisitors },
                { label: "Hairstyle Views", value: report.overview.totalHairstyleViews },
                { label: "Quizzes Completed", value: report.overview.quizCompletions },
                { label: "Unique AI Users", value: report.overview.uniqueAiTryOnUsers },
                { label: "Successful AI Previews", value: report.overview.successfulAiGenerations },
                {
                  label: "Total AI Cost",
                  value: `₹${report.overview.totalAiOperatingCostInr}`,
                },
                {
                  label: "Remaining Monthly Budget",
                  value: `₹${report.overview.remainingMonthlyBudgetInr}`,
                },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-2xl border border-cream-200 bg-white p-4 shadow-sm"
                >
                  <p className="text-xs font-medium text-stone-500">{m.label}</p>
                  <p className="mt-1.5 text-xl font-bold text-charcoal-950">
                    {m.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Budget Progress */}
            <div className="mt-4 rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
              <div className="flex justify-between text-xs font-semibold text-charcoal-900">
                <span>Monthly AI Budget Consumed</span>
                <span>
                  {budgetConsumedPct}% (₹
                  {(
                    report.overview.monthlyBudgetInr -
                    report.overview.remainingMonthlyBudgetInr
                  ).toFixed(2)}{" "}
                  / ₹{report.overview.monthlyBudgetInr})
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-cream-100">
                <div
                  className="h-full rounded-full bg-gold-500"
                  style={{ width: `${budgetConsumedPct}%` }}
                />
              </div>
            </div>
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <SimpleLineChart
              title="Daily Website Visitors"
              points={report.charts.dailyVisitors.map((d) => ({
                label: d.date,
                value: d.visitors,
              }))}
            />
            <SimpleLineChart
              title="Daily Unique AI Users"
              points={report.charts.dailyVisitors.map((d) => ({
                label: d.date,
                value: d.uniqueAiUsers,
              }))}
              color="#141311"
            />
            <SimpleLineChart
              title="Daily AI Expenditure (INR)"
              points={report.charts.dailyAiExpenditure.map((d) => ({
                label: d.date,
                value: d.costInr,
              }))}
              unitPrefix="₹"
            />
            <SimpleBarChart
              title="Successful vs. Failed AI Generations"
              items={[
                {
                  label: "Successful Generations",
                  value: report.charts.successVsFailed.succeeded,
                },
                {
                  label: "Failed Generations",
                  value: report.charts.successVsFailed.failed,
                },
              ]}
              barColorClass="bg-charcoal-950"
            />
          </section>

          {/* Phase 1 & Phase 2 Breakdowns */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <SimpleBarChart
              title="Phase 1 — Most Viewed Hairstyles"
              items={report.phase1.mostViewedHairstyles.map((h) => ({
                label: h.name,
                value: h.count,
              }))}
            />
            <SimpleBarChart
              title="Phase 2 — Most Requested AI Hairstyles"
              items={report.phase2.mostRequestedAiHairstyles.map((h) => ({
                label: h.name,
                value: h.count,
              }))}
            />
          </section>

          {/* Phase 1 & Phase 2 Summary Cards */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-charcoal-950">
                Phase 1 — Discovery Metrics
              </h2>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-stone-500">Daily / Weekly / Monthly Visitors</dt>
                  <dd className="font-bold">
                    {report.phase1.dailyVisitors} / {report.phase1.weeklyVisitors} /{" "}
                    {report.phase1.monthlyVisitors}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Quiz Completion Rate</dt>
                  <dd className="font-bold">{report.phase1.quizCompletionRate}%</dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Most Popular Language</dt>
                  <dd className="font-bold uppercase">{report.phase1.mostPopularLanguage}</dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">AI Try-On Button Clicks</dt>
                  <dd className="font-bold">{report.phase1.tryOnButtonClicks}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-charcoal-950">
                Phase 2 — AI Virtual Try-On Metrics
              </h2>
              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-stone-500">Try-On Openers / Direct</dt>
                  <dd className="font-bold">
                    {report.phase2.uniqueTryOnOpeners} / {report.phase2.directTryOnVisitors}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Generation Success Rate</dt>
                  <dd className="font-bold">{report.phase2.generationSuccessRate}%</dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">AI Adoption / Download Rate</dt>
                  <dd className="font-bold">
                    {report.phase2.aiAdoptionRate}% / {report.phase2.aiDownloadRate}%
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Avg Generation Time / Cost</dt>
                  <dd className="font-bold">
                    {report.phase2.averageGenerationTimeMs} ms / ₹
                    {report.phase2.averageCostPerSuccessInr}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Free Credits Allocated / Consumed</dt>
                  <dd className="font-bold">
                    {report.phase2.freeCreditsAllocated} / {report.phase2.freeCreditsConsumed}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Users Reaching Free Limit</dt>
                  <dd className="font-bold">{report.phase2.creditLimitReachedUsers}</dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Conversion Funnel */}
          <section className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-charcoal-950">
              Visitor-to-AI Conversion Funnel
            </h2>
            <div className="mt-4 space-y-3">
              {report.funnel.map((step, index) => (
                <div key={step.stage} className="space-y-1">
                  <div className="flex flex-wrap justify-between gap-2 text-xs">
                    <span className="font-semibold text-charcoal-950">
                      {index + 1}. {step.stage}
                    </span>
                    <span className="text-stone-600">
                      <strong className="text-charcoal-950">{step.uniqueUsers}</strong> users •{" "}
                      {step.conversionFromPreviousPct}% from prev •{" "}
                      {step.conversionFromStartPct}% overall
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-100">
                    <div
                      className="h-full rounded-full bg-gold-500"
                      style={{ width: `${step.conversionFromStartPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
