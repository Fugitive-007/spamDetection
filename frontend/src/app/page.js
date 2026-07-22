"use client";

import { useState } from "react";
import EmailForm from "@/components/EmailForm";
import NavBar from "@/components/NavBar";
import PredictionResult from "@/components/PredictionResult";
import { predictEmail } from "@/services/api";

export default function Home() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await predictEmail(text.trim());
      setResult(response.data);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Failed to classify email. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <NavBar />
      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Classify Email</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Paste message content below. The system uses Naive Bayes with TF-IDF features.
          </p>
        </div>
        <EmailForm text={text} onTextChange={setText} onSubmit={handleSubmit} loading={loading} />
        <PredictionResult result={result} error={error} />
      </main>
    </>
  );
}
