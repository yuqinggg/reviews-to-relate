import type { NormalizedReview } from "../reviews/types";

export type SentimentLabel = "positive" | "neutral" | "negative";

export interface SentimentResult {
  label: SentimentLabel;
  /** Whether this came from an actual star rating or the text-lexicon fallback (less reliable). */
  source: "rating" | "text";
}

const POSITIVE_WORDS = [
  "great", "excellent", "amazing", "fantastic", "wonderful", "perfect", "love",
  "happy", "pleased", "brilliant", "superb", "easy", "fast", "friendly", "helpful",
  "recommend", "smooth", "quick", "impressed", "good",
];

const NEGATIVE_WORDS = [
  "terrible", "awful", "horrible", "worst", "waste", "rude", "broken", "disgusting",
  "never again", "refuse", "refused", "useless", "poor", "disappointed", "disappointing",
  "avoid", "shocking", "appalling", "nightmare", "scam", "ripoff", "rip off",
];

export function sentimentFromRating(rating: number): SentimentLabel {
  if (rating <= 2) return "negative";
  if (rating >= 4) return "positive";
  return "neutral";
}

export function sentimentFromText(text: string): SentimentLabel {
  const lower = text.toLowerCase();
  let score = 0;
  for (const word of NEGATIVE_WORDS) if (lower.includes(word)) score -= 1;
  for (const word of POSITIVE_WORDS) if (lower.includes(word)) score += 1;
  if (score < 0) return "negative";
  if (score > 0) return "positive";
  return "neutral";
}

export function classifySentiment(review: NormalizedReview): SentimentResult {
  if (review.rating !== null) {
    return { label: sentimentFromRating(review.rating), source: "rating" };
  }
  return { label: sentimentFromText(review.text), source: "text" };
}
