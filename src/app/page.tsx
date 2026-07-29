"use client";

import { useState, useTransition } from "react";
import { AnalysisSummary } from "@/components/AnalysisSummary";
import { FileDropzone } from "@/components/FileDropzone";
import { JourneyMapCanvas } from "@/components/JourneyMapCanvas";
import { StepIndicator, type WizardStep } from "@/components/StepIndicator";
import { buildJourneyModel } from "@/lib/analysis/buildJourneyModel";
import type { JourneyModel } from "@/lib/analysis/types";
import { normalizeReviews } from "@/lib/reviews/normalize";

export default function Home() {
  const [step, setStep] = useState<WizardStep>("upload");
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [journeyModel, setJourneyModel] = useState<JourneyModel | null>(null);
  const [, startTransition] = useTransition();

  function handleFileRead(fileContents: string) {
    setError(null);

    let parsed: unknown;
    try {
      parsed = JSON.parse(fileContents);
    } catch {
      setError("This file isn't valid JSON. Please check the export and try again.");
      return;
    }

    const result = normalizeReviews(parsed);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setWarnings(result.warnings);
    setStep("analyzing");

    startTransition(() => {
      const model = buildJourneyModel(result.reviews);
      setJourneyModel(model);
      setStep("result");
    });
  }

  function handleReset() {
    setStep("upload");
    setError(null);
    setWarnings([]);
    setJourneyModel(null);
  }

  if (step === "result" && journeyModel) {
    return (
      <main className="flex h-screen flex-col bg-slate-50">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
          <StepIndicator step={step} />
          <button
            onClick={handleReset}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Start over
          </button>
        </div>
        {warnings.length > 0 && (
          <div className="border-b border-amber-200 bg-amber-50 px-6 py-2 text-sm text-amber-800">
            {warnings.join(" ")}
          </div>
        )}
        <AnalysisSummary model={journeyModel} />
        <div className="relative flex-1">
          <JourneyMapCanvas model={journeyModel} />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto flex max-w-2xl flex-col gap-8 px-6 py-16">
        <header className="text-center">
          <h1 className="text-3xl font-semibold text-slate-900">Reviews → Journey Map</h1>
          <p className="mt-2 text-slate-600">
            Drop in a customer review export and get back a visual journey map with the most
            common pain points highlighted.
          </p>
        </header>

        <StepIndicator step={step} />

        {step === "upload" && <FileDropzone onFileRead={handleFileRead} error={error} />}

        {step === "analyzing" && (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-600">
            Analyzing reviews…
          </div>
        )}
      </div>
    </main>
  );
}
