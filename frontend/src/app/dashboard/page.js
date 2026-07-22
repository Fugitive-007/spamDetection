"use client";

import { useCallback, useEffect, useState } from "react";
import ConfidenceDistributionChart from "@/components/ConfidenceDistributionChart";
import MetricCards from "@/components/MetricCards";
import NavBar from "@/components/NavBar";
import PredictionsTimeline from "@/components/PredictionsTimeline";
import SpamPieChart from "@/components/SpamPieChart";
import VolumeTrendChart from "@/components/VolumeTrendChart";
import {
  getAnalytics,
  getConfidenceDistribution,
  getTimeline,
} from "@/services/api";

const DAY_OPTIONS = [
  { value: 0, label: "All time" },
  { value: 7, label: "Last 7 days" },
  { value: 14, label: "Last 14 days" },
  { value: 30, label: "Last 30 days" },
];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [confidence, setConfidence] = useState(null);
  const [days, setDays] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = days > 0 ? { days } : {};
      const [statsRes, timelineRes, confidenceRes] = await Promise.all([
        getAnalytics(),
        getTimeline(params),
        getConfidenceDistribution(),
      ]);
      setStats(statsRes.data);
      setTimeline(timelineRes.data.points);
      setConfidence(confidenceRes.data);
    } catch {
      setError("Could not load analytics. Ensure the backend and database are running.");
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <NavBar />
      <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              Charts and metrics derived from prediction history stored in the database.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2"
              aria-label="Timeline period"
            >
              {DAY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50"
            >
              {loading ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <MetricCards stats={stats} loading={loading} />

        {stats && stats.total > 0 && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Avg spam confidence:{" "}
            <span className="font-medium text-red-600">
              {(stats.avg_spam_confidence * 100).toFixed(1)}%
            </span>
            {" · "}
            Avg ham confidence:{" "}
            <span className="font-medium text-green-600">
              {(stats.avg_ham_confidence * 100).toFixed(1)}%
            </span>
            {" · "}
            Low confidence (&lt;60%):{" "}
            <span className="font-medium">{stats.low_confidence_count}</span>
          </p>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <h2 className="text-sm font-semibold mb-1">Spam vs Ham distribution</h2>
            <p className="text-xs text-zinc-500 mb-4">Share of labels in prediction history</p>
            <SpamPieChart stats={stats} />
          </section>

          <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <h2 className="text-sm font-semibold mb-1">Confidence distribution</h2>
            <p className="text-xs text-zinc-500 mb-4">
              How sure the model was across history (by confidence bucket)
            </p>
            <ConfidenceDistributionChart buckets={confidence?.buckets} />
          </section>

          <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <h2 className="text-sm font-semibold mb-1">Daily volume (stacked)</h2>
            <p className="text-xs text-zinc-500 mb-4">Spam and ham counts per day from history</p>
            <PredictionsTimeline points={timeline} />
          </section>

          <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <h2 className="text-sm font-semibold mb-1">Volume trend</h2>
            <p className="text-xs text-zinc-500 mb-4">Daily prediction volume over the selected period</p>
            <VolumeTrendChart points={timeline} />
          </section>
        </div>
      </main>
    </>
  );
}
