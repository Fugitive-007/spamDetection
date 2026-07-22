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

export default function PredictionsTimeline({ points }) {
  if (!points?.length) {
    return (
      <div className="flex items-center justify-center h-64 text-sm text-zinc-500">
        Timeline will appear after predictions are saved.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={points}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Legend />
        <Bar dataKey="spam_count" name="Spam" fill="#dc2626" stackId="a" radius={[0, 0, 0, 0]} />
        <Bar dataKey="ham_count" name="Ham" fill="#16a34a" stackId="a" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
