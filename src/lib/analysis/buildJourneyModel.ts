import type { NormalizedReview } from "../reviews/types";
import { extractPainPoints } from "./painPoints";
import { classifySentiment } from "./sentiment";
import { classifyStage, STAGES, stageLabel } from "./stages";
import type { JourneyModel, Stage, StageId } from "./types";

export function buildJourneyModel(reviews: NormalizedReview[]): JourneyModel {
  const byStage = new Map<StageId, NormalizedReview[]>();

  for (const review of reviews) {
    const stageId = classifyStage(review.text);
    const bucket = byStage.get(stageId) ?? [];
    bucket.push(review);
    byStage.set(stageId, bucket);
  }

  const stageOrder: StageId[] = [...STAGES.map((stage) => stage.id), "other"];

  const stages: Stage[] = stageOrder
    .filter((id) => (byStage.get(id)?.length ?? 0) > 0)
    .map((id) => {
      const stageReviews = byStage.get(id) ?? [];
      let positiveCount = 0;
      let neutralCount = 0;
      let negativeCount = 0;
      const negativeTexts: string[] = [];

      for (const review of stageReviews) {
        const { label } = classifySentiment(review);
        if (label === "positive") positiveCount += 1;
        else if (label === "neutral") neutralCount += 1;
        else {
          negativeCount += 1;
          negativeTexts.push(review.text);
        }
      }

      return {
        id,
        label: stageLabel(id),
        totalCount: stageReviews.length,
        positiveCount,
        neutralCount,
        negativeCount,
        painPoints: extractPainPoints(negativeTexts),
      };
    });

  return {
    stages,
    totalReviews: reviews.length,
    generatedAt: new Date().toISOString(),
  };
}
