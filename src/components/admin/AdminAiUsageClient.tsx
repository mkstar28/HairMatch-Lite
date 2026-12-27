"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Power, ShieldAlert } from "lucide-react";
import { SimpleBarChart } from "@/components/admin/SimpleCharts";
import type { AdminAiUsageSummary } from "@/types/ai-tryon";

export function AdminAiUsageClient() {
  const [summary, setSummary] = useState<AdminAiUsageSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toggling, setToggling] = useState(false);

  const loadSummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/ai-usage", { cache: "no-store" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Unable to load AI usage metrics.");
        return;
      }
      setSummary((await res.json()) as AdminAiUsageSummary);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSummary();
  }, []);

  const handleToggleKillSwitch = async () => {
    if (!summary || toggling) return;
    setToggling(true);
    try {
      const res = await fetch("/api/admin/ai-usage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generationsDisabled: !summary.generationsDisabled,
        }),
      });
      if (res.ok) {
        setSummary((prev) =>
          prev ? { ...prev, generationsDisabled: !prev.generationsDisabled } : prev
        );
      }
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-charcoal-950">
            Admin AI Usage &amp; Budget Control
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Protected owner console. User selfies are never displayed here.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/reference-images"
            className="inline-flex items-center gap-2 rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal-950 hover:border-gold-400"
          >
            Generate Reference Photos
          </Link>
          <Link
            href="/admin/analytics"
            className="inline-flex items-center gap-2 rounded-xl bg-charcoal-950 px-4 py-2.5 text-sm font-semibold text-gold-300 hover:bg-charcoal-800"
          >
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            Open Full Analytics Dashboard
          </Link>
        </div>
      </div>

      {loading ? (
        <p className="mt-10 text-sm text-stone-500">Loading usage metrics…</p>
      ) : error || !summary ? (
        <div className="mt-8 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{error || "Metrics unavailable."}</p>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {/* Emergency Kill Switch */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cream-200 bg-white p-6 shadow-sm">
            <div>
              <h2 className="font-display text-lg font-bold text-charcoal-950">
                Emergency AI Generation Switch
              </h2>
              <p className="mt-1 text-xs text-stone-600 sm:text-sm">
                {summary.generationsDisabled
                  ? "New AI generations are currently DISABLED across the site."
                  : "New AI generations are currently ENABLED (subject to user credits & budget)."}
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleKillSwitch}
              disabled={toggling}
              data-testid="admin-kill-switch"
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
                summary.generationsDisabled
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "bg-red-600 text-white hover:bg-red-700"
              }`}
            >
              <Power className="h-4 w-4" aria-hidden="true" />
              <span>
                {summary.generationsDisabled
                  ? "Re-enable AI Generations"
                  : "Disable AI Generations Now"}
              </span>
            </button>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Registered Users", value: summary.totalUsers },
              {
                label: "Free Previews Generated",
                value: summary.totalFreePreviewsGenerated,
              },
              {
                label: "Successful / Failed",
                value: `${summary.successfulGenerations} / ${summary.failedGenerations}`,
              },
              {
                label: "Today's Usage / Limit",
                value: `${summary.dailyUsageCount} / ${summary.dailyLimit}`,
              },
              {
                label: "Monthly Requests",
                value: summary.monthlyUsageCount,
              },
              {
                label: "Actual / Est. Monthly Cost",
                value: `₹${summary.actualMonthlyCostInr} / ₹${summary.estimatedMonthlyCostInr}`,
              },
              {
                label: "Remaining Monthly Budget",
                value: `₹${summary.remainingMonthlyBudgetInr} of ₹${summary.monthlyBudgetInr}`,
              },
              {
                label: "Avg Cost per Success",
                value: `₹${summary.averageCostPerSuccessInr}`,
              },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm"
              >
                <p className="text-xs font-semibold text-stone-500">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-charcoal-950">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          <SimpleBarChart
            title="Most Requested AI Hairstyles"
            items={summary.mostRequestedHairstyles.map((h) => ({
              label: h.hairstyleName,
              value: h.count,
            }))}
          />
        </div>
      )}
    </div>
  );
}
