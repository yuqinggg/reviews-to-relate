import { describe, expect, it } from "vitest";
import { extractPainPoints } from "./painPoints";

describe("extractPainPoints", () => {
  it("returns an empty list when there are no negative reviews", () => {
    expect(extractPainPoints([])).toEqual([]);
  });

  it("ranks recurring phrases by frequency and attaches sample quotes", () => {
    const negativeTexts = [
      "The delivery was late and nobody told me",
      "Delivery was late again, third time this month",
      "Late delivery ruined the surprise",
      "Completely unrelated one-off complaint about packaging",
    ];

    const painPoints = extractPainPoints(negativeTexts, 5);

    expect(painPoints.length).toBeGreaterThan(0);
    const top = painPoints[0];
    expect(top.phrase).toMatch(/late|delivery/);
    expect(top.count).toBeGreaterThanOrEqual(3);
    expect(top.sampleQuotes.length).toBeGreaterThan(0);
    expect(top.sampleQuotes.length).toBeLessThanOrEqual(2);
  });

  it("excludes phrases that only occur once", () => {
    const painPoints = extractPainPoints(["A totally unique one-off complaint here"], 5);
    expect(painPoints).toEqual([]);
  });

  it("caps very long sample quotes with an ellipsis", () => {
    const longText = `late delivery ${"x".repeat(300)} late delivery again`;
    const painPoints = extractPainPoints([longText, "late delivery, again and again"], 5);
    const quote = painPoints[0]?.sampleQuotes[0];
    expect(quote).toBeDefined();
    expect(quote!.length).toBeLessThanOrEqual(161);
  });
});
