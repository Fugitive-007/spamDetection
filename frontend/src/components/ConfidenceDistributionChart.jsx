"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function ConfidenceDistributionChart({ buckets }) {
  if (!buckets?.length || buckets.every((b) => b.total === 0)) {
    return (
      <div className="flex items-center justify-center h-64 text-sm text-zinc-500">
        Confidence analysis appears after predictions are saved to history.
      </div>
    );
  }

  const data = buckets.map((b) => ({
    range: b.range_label,
    Spam: b.spam_count,
    Ham: b.ham_count,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
        <XAxis dataKey="range" tick={{ fontSize: 11 }} />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Legend />
        <Bar dataKey="Spam" fill="#dc2626" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Ham" fill="#16a34a" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
