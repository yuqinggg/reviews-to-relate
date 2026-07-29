import type { JourneyModel } from "@/lib/analysis/types";

interface AnalysisSummaryProps {
  model: JourneyModel;
}

export function AnalysisSummary({ model }: AnalysisSummaryProps) {
  const topPainPoint = model.stages
    .flatMap((stage) => stage.painPoints.map((painPoint) => ({ ...painPoint, stageLabel: stage.label })))
    .sort((a, b) => b.count - a.count)[0];

  return (
    <div className="border-b border-slate-200 bg-white px-6 py-3 text-sm text-slate-700">
      We found <strong>{model.totalReviews}</strong> reviews across{" "}
      <strong>{model.stages.length}</strong> journey stage{model.stages.length === 1 ? "" : "s"}.
      {topPainPoint && (
        <>
          {" "}
          Top pain point: <strong>{topPainPoint.phrase}</strong> ({topPainPoint.count} mentions in{" "}
          {topPainPoint.stageLabel}).
        </>
      )}
    </div>
  );
}
