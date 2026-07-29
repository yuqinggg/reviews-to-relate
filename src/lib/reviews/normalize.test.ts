import { describe, expect, it } from "vitest";
import { normalizeReviews } from "./normalize";

describe("normalizeReviews", () => {
  it("normalizes a plain array with Trustpilot-style field names", () => {
    const result = normalizeReviews([
      { review_text: "Late delivery, very annoyed", review_rating: 1, review_date: "2024-01-05" },
      { review_text: "Great product, works well", review_rating: 5, review_date: "2024-02-10" },
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reviews).toHaveLength(2);
    expect(result.reviews[0].text).toBe("Late delivery, very annoyed");
    expect(result.reviews[0].rating).toBe(1);
    expect(result.reviews[0].date).toBe(new Date("2024-01-05").toISOString());
  });

  it("normalizes an object wrapper with a 'reviews' key and Google-style field names", () => {
    const result = normalizeReviews({
      reviews: [{ content: "Rude staff at checkout", stars: 2, reviewer_name: "A. Smith" }],
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reviews).toHaveLength(1);
    expect(result.reviews[0].author).toBe("A. Smith");
    expect(result.reviews[0].rating).toBe(2);
  });

  it("normalizes a 10-point rating scale down to 1-5", () => {
    const result = normalizeReviews([
      { text: "ok", rating: 10 },
      { text: "bad", rating: 2 },
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reviews[0].rating).toBe(5);
    expect(result.reviews[1].rating).toBe(1);
  });

  it("normalizes a percentage rating scale down to 1-5", () => {
    const result = normalizeReviews([{ text: "ok", rating: 80 }]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reviews[0].rating).toBe(4);
  });

  it("returns a plain-language error for a file with no review-like array", () => {
    const result = normalizeReviews({ foo: "bar" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/doesn't look like a review export/);
  });

  it("returns a plain-language error when no records contain text", () => {
    const result = normalizeReviews([{ rating: 5 }, { rating: 1 }]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toMatch(/recognizable review text/);
  });

  it("warns but succeeds when some records are missing text", () => {
    const result = normalizeReviews([
      { text: "fine", rating: 3 },
      { rating: 1 },
    ]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.reviews).toHaveLength(1);
    expect(result.warnings[0]).toMatch(/1 record\(s\) were skipped/);
  });
});
