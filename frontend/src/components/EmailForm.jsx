"use client";

const SAMPLES = {
  spam: "Congratulations! You won a $1000 gift card. Click here to claim your prize now!",
  ham: "Hi, are we still meeting for lunch tomorrow at noon? Let me know if the time works.",
};

export default function EmailForm({ text, onTextChange, onSubmit, loading }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-4"
    >
      <label htmlFor="email-text" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Email / message content
      </label>
      <textarea
        id="email-text"
        rows={8}
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        placeholder="Paste email or SMS content here..."
        className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y min-h-[160px]"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onTextChange(SAMPLES.spam)}
          className="text-xs px-3 py-1.5 rounded-full border border-red-200 text-red-700 dark:border-red-900 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50"
        >
          Load spam sample
        </button>
        <button
          type="button"
          onClick={() => onTextChange(SAMPLES.ham)}
          className="text-xs px-3 py-1.5 rounded-full border border-green-200 text-green-700 dark:border-green-900 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/50"
        >
          Load ham sample
        </button>
      </div>
      <button
        type="submit"
        disabled={loading || !text.trim()}
        className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? "Classifying..." : "Classify Email"}
      </button>
    </form>
  );
}
