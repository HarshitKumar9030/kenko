
'use client';

import { useState } from 'react';
import { Hero } from './components/Hero';
import { VitalsForm } from './components/VitalsForm';
import { ResultsDisplay } from './components/ResultsDisplay';

type PredictResult = {
  error?: string;
  [key: string]: unknown;
};

export default function Home() {
  const [result, setResult] = useState<PredictResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toErrorMessage = (err: unknown): string | null => {
    if (err === null || err === undefined) return null;
    if (typeof err === 'string') return err;
    if (err instanceof Error && err.message) return err.message;
    if (typeof err === 'object') {
      const maybe = err as { error?: unknown; message?: unknown };
      if (typeof maybe.error === 'string') return maybe.error;
      if (typeof maybe.message === 'string') return maybe.message;
      try {
        return JSON.stringify(err, null, 2);
      } catch {
        return 'Unknown error';
      }
    }
    return String(err);
  };

  const handleResult = (data: PredictResult | null) => {
    setResult(data);
    setError(null);
  };

  const handleError = (err: unknown) => {
    setError(toErrorMessage(err));
    setResult(null);
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] selection:bg-[#EAECE4] selection:text-[#182116] overflow-x-hidden font-manrope">
      <Hero />
      <section id="demo-section" className="py-32 px-6 md:px-12 max-w-6xl mx-auto border-t border-transparent bg-[#FAFAF7] rounded-[3rem] shadow-none mb-32">
        <VitalsForm onResult={handleResult} onError={handleError} />
        {result && !result.error && (
          <ResultsDisplay result={result} />
        )}
        {error && (
          <div className="bg-[#F8EAE6] text-[#865142] p-6 rounded-[2rem] mt-8 flex flex-col text-center">
            <h4 className="font-bold tracking-tight text-xl mb-2 font-heading">Inference Error</h4>
            <p className="font-medium whitespace-pre-wrap text-sm text-left bg-[#FFFAF9] bg-opacity-70 p-4 rounded-xl overflow-x-auto">{error}</p>
          </div>
        )}
      </section>
      <footer className="py-12 text-center text-[#9CAAA0] font-medium text-sm tracking-wide">
        <p>Kenko Analytics • Built locally, inferred locally</p>
      </footer>
    </main>
  );
}