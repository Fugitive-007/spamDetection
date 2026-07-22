"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import NavBar from "@/components/NavBar";
import { getAnalytics, getPredictions } from "@/services/api";

const PIE_COLORS = { spam: "#dc2626", ham: "#16a34a" };

export default function HistoryPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [labelFilter, setLabelFilter] = useState("");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, page_size: 15 };
      if (labelFilter) params.label = labelFilter;
      const [historyRes, statsRes] = await Promise.all([
        getPredictions(params),
        getAnalytics(),
      ]);
      setItems(historyRes.data.items);
      setTotal(historyRes.data.total);
      setStats(statsRes.data);
    } catch {
      setError("Could not load prediction history.");
    } finally {
      setLoading(false);
    }
  }, [page, labelFilter]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const totalPages = Math.max(1, Math.ceil(total / 15));

  const pageConfidenceData = useMemo(() => {
    if (!items.length) return [];
    return items.map((item) => ({
      id: `#${item.id}`,
      confidence: Number((item.confidence * 100).toFixed(1)),
      fill: item.label === "spam" ? "#dc2626" : "#16a34a",
      label: item.label,
    }));
  }, [items]);

  const pieData = useMemo(() => {
    if (!stats || stats.total === 0) return [];
    return [
      { name: "Spam", value: stats.spam_count },
      { name: "Ham", value: stats.ham_count },
    ];
  }, [stats]);

  return (
    <>
      <NavBar />
      <main className="max-w-6xl mx-auto px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Prediction History</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              {total} total records · charts below summarize saved history
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={labelFilter}
              onChange={(e) => {
                setLabelFilter(e.target.value);
                setPage(1);
              }}
              className="text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2"
            >
              <option value="">All labels</option>
              <option value="spam">Spam only</option>
              <option value="ham">Ham only</option>
            </select>
            <Link
              href="/dashboard"
              className="text-sm rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 px-3 py-2 hover:opacity-90"
            >
              Full analytics
            </Link>
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        {/* History-based analysis summary */}
        <div className="grid lg:grid-cols-2 gap-6">
          <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <h2 className="text-sm font-semibold mb-1">History label mix</h2>
            <p className="text-xs text-zinc-500 mb-3">Overall spam vs ham from all saved predictions</p>
            {!stats || stats.total === 0 ? (
              <div className="flex items-center justify-center h-48 text-sm text-zinc-500">
                No history yet. Classify a message to populate charts.
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="55%" height={180}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={2}
                    >
                      {pieData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[entry.name.toLowerCase()] || "#64748b"}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <ul className="text-sm space-y-2">
                  <li>
                    <span className="text-red-600 font-semibold">{stats.spam_count}</span> spam (
                    {stats.spam_rate}%)
                  </li>
                  <li>
                    <span className="text-green-600 font-semibold">{stats.ham_count}</span> ham
                  </li>
                  <li className="text-zinc-500">
                    Avg confidence {(stats.avg_confidence * 100).toFixed(1)}%
                  </li>
                </ul>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <h2 className="text-sm font-semibold mb-1">Confidence on this page</h2>
            <p className="text-xs text-zinc-500 mb-3">
              Model confidence for the {items.length} visible history rows
            </p>
            {!pageConfidenceData.length ? (
              <div className="flex items-center justify-center h-48 text-sm text-zinc-500">
                No rows to chart for the current filter.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={pageConfidenceData}>
                  <XAxis dataKey="id" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} unit="%" />
                  <Tooltip
                    formatter={(value, _name, props) => [
                      `${value}% (${props.payload.label})`,
                      "Confidence",
                    ]}
                  />
                  <Bar dataKey="confidence" radius={[4, 4, 0, 0]}>
                    {pageConfidenceData.map((entry) => (
                      <Cell key={entry.id} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </section>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Label</th>
                <th className="px-4 py-3 font-medium">Confidence</th>
                <th className="px-4 py-3 font-medium">Message</th>
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                    Loading...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                    No predictions yet.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-t border-zinc-100 dark:border-zinc-800">
                    <td className="px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                          item.label === "spam"
                            ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
                            : "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                        }`}
                      >
                        {item.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">{(item.confidence * 100).toFixed(1)}%</td>
                    <td className="px-4 py-3 max-w-md truncate" title={item.email_text}>
                      {item.email_text}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-zinc-500">
                      {new Date(item.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1.5 text-sm rounded border disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-zinc-500">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 text-sm rounded border disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </main>
    </>
  );
}
