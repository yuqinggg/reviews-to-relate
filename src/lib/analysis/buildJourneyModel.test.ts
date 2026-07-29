import { describe, expect, it } from "vitest";
import { buildJourneyModel } from "./buildJourneyModel";
import type { NormalizedReview } from "../reviews/types";

function review(text: string, rating: number | null, index: number): NormalizedReview {
  return { id: `r-${index}`, text, rating, date: null, author: null, raw: {} };
}

describe("buildJourneyModel", () => {
  it("groups reviews into stages and computes sentiment counts", () => {
    const reviews: NormalizedReview[] = [
      review("Delivery was late again, third time this month", 1, 0),
      review("The courier was late and the parcel arrived damaged", 2, 1),
      review("Delivery arrived early, great service", 5, 2),
      review("Customer service was rude when I asked for a refund", 1, 3),
    ];

    const model = buildJourneyModel(reviews);

    expect(model.totalReviews).toBe(4);
    const deliveryStage = model.stages.find((s) => s.id === "delivery");
    expect(deliveryStage).toBeDefined();
    expect(deliveryStage!.totalCount).toBe(3);
    expect(deliveryStage!.negativeCount).toBe(2);
    expect(deliveryStage!.positiveCount).toBe(1);

    const supportStage = model.stages.find((s) => s.id === "support_returns");
    expect(supportStage?.negativeCount).toBe(1);
  });

  it("returns an empty stage list for an empty review set", () => {
    const model = buildJourneyModel([]);
    expect(model.stages).toEqual([]);
    expect(model.totalReviews).toBe(0);
  });
});
