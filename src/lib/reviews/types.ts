export interface NormalizedReview {
  id: string;
  text: string;
  /** Normalized to a 1-5 scale regardless of the source's original rating scale, or null if no rating was found. */
  rating: number | null;
  /** ISO date string, or null if no parseable date was found. */
  date: string | null;
  author: string | null;
  /** The original, unmodified record this review was extracted from — kept for debugging. */
  raw: Record<string, unknown>;
}

export type ParseResult =
  | { ok: true; reviews: NormalizedReview[]; warnings: string[] }
  | { ok: false; error: string };
