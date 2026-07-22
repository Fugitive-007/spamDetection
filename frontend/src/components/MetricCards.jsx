export default function MetricCards({ stats, loading }) {
  const cards = [
    {
      label: "Total predictions",
      value: stats?.total ?? "—",
      color: "text-zinc-900 dark:text-zinc-100",
    },
    {
      label: "Spam",
      value: stats?.spam_count ?? "—",
      color: "text-red-600",
    },
    {
      label: "Ham (not spam)",
      value: stats?.ham_count ?? "—",
      color: "text-green-600",
    },
    {
      label: "Spam rate",
      value: stats ? `${stats.spam_rate}%` : "—",
      color: "text-amber-600",
    },
    {
      label: "Avg confidence",
      value: stats ? `${(stats.avg_confidence * 100).toFixed(1)}%` : "—",
      color: "text-blue-600",
    },
    {
      label: "High confidence (≥90%)",
      value: stats?.high_confidence_count ?? "—",
      color: "text-violet-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm"
        >
          <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
            {card.label}
          </p>
          <p className={`mt-2 text-2xl font-bold ${card.color} ${loading ? "animate-pulse" : ""}`}>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
