"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-[70vh] place-items-center px-5 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-line bg-white p-8 text-center shadow-sm">
        <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-rose/10 text-2xl">
          ⚠️
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-forest">
          Something went wrong
        </h1>
        <p className="mt-1 font-urdu text-lg text-ink/70" dir="rtl">
          کچھ غلط ہو گیا
        </p>
        <p className="mt-4 text-sm leading-6 text-ink/60">
          The page could not be loaded right now. If this keeps happening the
          store database may be unavailable — please try again in a moment.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-forest/90"
          >
            <RotateCcw className="size-4" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-forest transition hover:border-forest/40"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
