export default function PredictionResult({ result, error }) {
  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900 px-4 py-3 text-sm text-red-700 dark:text-red-300">
        {error}
      </div>
    );
  }

  if (!result) return null;

  const isSpam = result.label === "spam";
  const confidencePct = (result.confidence * 100).toFixed(1);

  return (
    <div
      className={`rounded-xl border px-5 py-4 ${
        isSpam
          ? "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30"
          : "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/30"
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold uppercase tracking-wide ${
            isSpam ? "bg-red-600 text-white" : "bg-green-600 text-white"
          }`}
        >
          {result.label}
        </span>
        <span className="text-sm text-zinc-600 dark:text-zinc-400">
          Confidence: <strong>{confidencePct}%</strong>
        </span>
      </div>
      <div className="mt-4 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${isSpam ? "bg-red-500" : "bg-green-500"}`}
          style={{ width: `${confidencePct}%` }}
        />
      </div>
      {result.probabilities && (
        <dl className="mt-4 grid grid-cols-2 gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          {Object.entries(result.probabilities).map(([label, prob]) => (
            <div key={label} className="flex justify-between gap-2">
              <dt className="capitalize">{label}</dt>
              <dd>{(prob * 100).toFixed(1)}%</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
