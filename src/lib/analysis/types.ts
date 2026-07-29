export type StageId =
  | "awareness"
  | "purchase"
  | "payment"
  | "delivery"
  | "product_quality"
  | "support_returns"
  | "other";

export interface PainPoint {
  id: string;
  phrase: string;
  count: number;
  severity: "low" | "medium" | "high";
  sampleQuotes: string[];
}

export interface Stage {
  id: StageId;
  label: string;
  totalCount: number;
  positiveCount: number;
  neutralCount: number;
  negativeCount: number;
  painPoints: PainPoint[];
}

export interface JourneyModel {
  /** Ordered left-to-right in the journey map. */
  stages: Stage[];
  totalReviews: number;
  generatedAt: string;
}
