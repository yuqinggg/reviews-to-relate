import type { NormalizedReview, ParseResult } from "./types";

// Field-name aliases seen across common review export shapes (Bright Data / Trustpilot / Google / Amazon / App Store).
const TEXT_KEYS = [
  "review_text",
  "reviewText",
  "text",
  "content",
  "body",
  "comment",
  "review",
  "review_content",
  "review_body",
  "description",
  "message",
  // Fallback: some Bright Data Trustpilot exports only have a title and no body text.
  "review_title",
];

const RATING_KEYS = [
  "rating",
  "stars",
  "review_rating",
  "score",
  "star_rating",
  "overall_rating",
  "ratingValue",
  "review_score",
];

const DATE_KEYS = [
  "date",
  "review_date",
  "date_of_experience",
  "review_date_of_experience",
  "experience_date",
  "created_at",
  "createdAt",
  "timestamp",
  "date_published",
  "publishedDate",
];

const AUTHOR_KEYS = [
  "author",
  "author_name",
  "authorName",
  "reviewer_name",
  "reviewer",
  "name",
  "user_name",
  "username",
  "reviewer_display_name",
];

const WRAPPER_KEYS = ["reviews", "data", "results", "items", "records"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function firstString(record: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim().length > 0) return value.trim();
  }
  return null;
}

function firstRawRating(record: Record<string, unknown>, keys: string[]): number | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string") {
      const match = value.match(/-?\d+(\.\d+)?/);
      if (match) return Number.parseFloat(match[0]);
    }
  }
  return null;
}

// Matches Trustpilot/Bright Data-style relative timestamps: "An hour ago", "3 days ago",
// "Updated a day ago". These show up instead of an absolute date for recent reviews.
const RELATIVE_DATE_PATTERN =
  /^(?:updated\s+)?(a|an|\d+)\s+(minute|hour|day|week|month|year)s?\s+ago$/i;

const RELATIVE_UNIT_MS: Record<string, number> = {
  minute: 60_000,
  hour: 3_600_000,
  day: 86_400_000,
  week: 7 * 86_400_000,
  month: 30 * 86_400_000,
  year: 365 * 86_400_000,
};

function parseRelativeDate(value: string): Date | null {
  const match = value.trim().match(RELATIVE_DATE_PATTERN);
  if (!match) return null;
  const amount = /^an?$/i.test(match[1]) ? 1 : Number.parseInt(match[1], 10);
  const unitMs = RELATIVE_UNIT_MS[match[2].toLowerCase()];
  return new Date(Date.now() - amount * unitMs);
}

function parseDate(record: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value !== "string" && typeof value !== "number") continue;
    if (typeof value === "string") {
      const relative = parseRelativeDate(value);
      if (relative) return relative.toISOString();
    }
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return null;
}

function extractRecords(input: unknown): Record<string, unknown>[] | null {
  if (Array.isArray(input)) {
    const records = input.filter(isRecord);
    if (records.length === 0) return null;

    // Bright Data-style paginated exports: an array of per-page scrape results, each
    // wrapping its own reviews array (and sometimes an `error`/`error_code` for a page
    // that failed to scrape and has no reviews at all).
    const wrapperKey = WRAPPER_KEYS.find((key) =>
      records.some((record) => Array.isArray(record[key])),
    );
    if (wrapperKey) {
      const nested: Record<string, unknown>[] = [];
      for (const record of records) {
        const inner = record[wrapperKey];
        if (Array.isArray(inner)) nested.push(...inner.filter(isRecord));
      }
      return nested;
    }

    return records;
  }
  if (isRecord(input)) {
    for (const key of WRAPPER_KEYS) {
      const value = input[key];
      if (Array.isArray(value)) return value.filter(isRecord);
    }
  }
  return null;
}

/**
 * Bright Data-style exports use inconsistent rating scales across sources (5-point, 10-point,
 * percentage). We detect the scale from the highest raw rating seen anywhere in the file and
 * normalize every review's rating onto a common 1-5 scale.
 */
function normalizeRatingScale(maxRawRating: number, raw: number): number {
  let normalized: number;
  if (maxRawRating <= 5) normalized = raw;
  else if (maxRawRating <= 10) normalized = raw / 2;
  else normalized = (raw / 100) * 5;
  return Math.max(0, Math.min(5, normalized));
}

export function normalizeReviews(input: unknown): ParseResult {
  const records = extractRecords(input);

  if (!records) {
    return {
      ok: false,
      error:
        "This file doesn't look like a review export. Expected a JSON array of reviews, or an object containing a 'reviews' list.",
    };
  }

  if (records.length === 0) {
    return { ok: false, error: "This file doesn't contain any reviews to analyze." };
  }

  type Staged = {
    text: string;
    rawRating: number | null;
    date: string | null;
    author: string | null;
    raw: Record<string, unknown>;
  };

  const staged: Staged[] = [];
  const rawRatings: number[] = [];
  let skippedNoText = 0;

  for (const record of records) {
    const text = firstString(record, TEXT_KEYS);
    if (!text) {
      skippedNoText += 1;
      continue;
    }
    const rawRating = firstRawRating(record, RATING_KEYS);
    if (rawRating !== null) rawRatings.push(rawRating);
    staged.push({
      text,
      rawRating,
      date: parseDate(record, DATE_KEYS),
      author: firstString(record, AUTHOR_KEYS),
      raw: record,
    });
  }

  if (staged.length === 0) {
    return {
      ok: false,
      error:
        "None of the records in this file contain recognizable review text. Check that this is a review export.",
    };
  }

  const warnings: string[] = [];
  if (skippedNoText > 0) {
    warnings.push(`${skippedNoText} record(s) were skipped because they had no review text.`);
  }

  const maxRawRating = rawRatings.length > 0 ? Math.max(...rawRatings) : null;

  const reviews: NormalizedReview[] = staged.map((item, index) => ({
    id: `review-${index}`,
    text: item.text,
    rating:
      item.rawRating === null || maxRawRating === null
        ? null
        : normalizeRatingScale(maxRawRating, item.rawRating),
    date: item.date,
    author: item.author,
    raw: item.raw,
  }));

  return { ok: true, reviews, warnings };
}
