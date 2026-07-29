import { describe, expect, it } from "vitest";
import { classifySentiment } from "./sentiment";
import type { NormalizedReview } from "../reviews/types";

function review(overrides: Partial<NormalizedReview>): NormalizedReview {
  return {
    id: "1",
    text: "",
    rating: null,
    date: null,
    author: null,
    raw: {},
    ...overrides,
  };
}

describe("classifySentiment", () => {
  it("uses the rating when present", () => {
    expect(classifySentiment(review({ rating: 1, text: "fine" }))).toEqual({
      label: "negative",
      source: "rating",
    });
    expect(classifySentiment(review({ rating: 5, text: "fine" }))).toEqual({
      label: "positive",
      source: "rating",
    });
    expect(classifySentiment(review({ rating: 3, text: "fine" }))).toEqual({
      label: "neutral",
      source: "rating",
    });
  });

  it("falls back to the text lexicon when no rating is present", () => {
    expect(
      classifySentiment(review({ rating: null, text: "This was an absolute nightmare, terrible service" })),
    ).toEqual({ label: "negative", source: "text" });

    expect(
      classifySentiment(review({ rating: null, text: "Fantastic, fast delivery, would recommend" })),
    ).toEqual({ label: "positive", source: "text" });

    expect(classifySentiment(review({ rating: null, text: "It arrived on Tuesday" }))).toEqual({
      label: "neutral",
      source: "text",
    });
  });
});
