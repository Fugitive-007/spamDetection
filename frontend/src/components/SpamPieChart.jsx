"use client";

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const COLORS = { spam: "#dc2626", ham: "#16a34a" };

export default function SpamPieChart({ stats }) {
  if (!stats || stats.total === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-sm text-zinc-500">
        No predictions yet. Classify an email to see analytics.
      </div>
    );
  }

  const data = [
    { name: "Spam", value: stats.spam_count },
    { name: "Ham", value: stats.ham_count },
  ];

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
          {data.map((entry) => (
            <Cell key={entry.name} fill={COLORS[entry.name.toLowerCase()] || "#64748b"} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
