export type WizardStep = "upload" | "analyzing" | "result";

interface StepIndicatorProps {
  step: WizardStep;
}

const STEPS: { id: WizardStep; label: string }[] = [
  { id: "upload", label: "Upload" },
  { id: "analyzing", label: "Review" },
  { id: "result", label: "Explore map" },
];

export function StepIndicator({ step }: StepIndicatorProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <ol className="flex items-center justify-center gap-3 text-sm">
      {STEPS.map((s, index) => (
        <li key={s.id} className="flex items-center gap-2">
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
              index <= currentIndex ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-500"
            }`}
          >
            {index + 1}
          </span>
          <span className={index <= currentIndex ? "font-medium text-slate-900" : "text-slate-400"}>
            {s.label}
          </span>
          {index < STEPS.length - 1 && (
            <span className="mx-1 text-slate-300" aria-hidden>
              →
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
