import type { StageId } from "./types";

export interface StageDefinition {
  id: Exclude<StageId, "other">;
  label: string;
  keywords: string[];
}

// Starter keyword dictionaries for a retail customer journey. Substring-matched against the
// lowercased review text — multi-word phrases (e.g. "out of stock") work fine as substrings.
export const STAGES: StageDefinition[] = [
  {
    id: "awareness",
    label: "Awareness & Research",
    keywords: [
      "website", "app", "search", "browse", "compare", "description", "photo",
      "picture", "price match", "reviews online",
    ],
  },
  {
    id: "purchase",
    label: "Purchase & Ordering",
    keywords: [
      "order", "add to cart", "add to basket", "checkout process", "click and collect",
      "in stock", "out of stock", "availability", "basket",
    ],
  },
  {
    id: "payment",
    label: "Payment & Checkout",
    keywords: [
      "pay", "payment", "card", "discount", "voucher", "promo code", "coupon",
      "charged", "billing", "checkout",
    ],
  },
  {
    id: "delivery",
    label: "Delivery & Shipping",
    keywords: [
      "delivery", "deliver", "courier", "shipping", "dispatch", "tracking",
      "arrived", "parcel", "driver", "shipment",
    ],
  },
  {
    id: "product_quality",
    label: "Product Quality & Usage",
    keywords: [
      "quality", "broken", "faulty", "defect", "damaged", "sturdy", "instructions",
      "assembly", "doesn't work", "stopped working",
    ],
  },
  {
    id: "support_returns",
    label: "Customer Support & Returns",
    keywords: [
      "refund", "return", "exchange", "customer service", "complaint", "on hold",
      "rude", "helpful", "customer support", "live chat",
    ],
  },
];

/**
 * Assigns a review to the stage whose keywords it matches most; reviews matching
 * no stage keywords are honestly bucketed as "other" rather than force-fit.
 */
export function classifyStage(text: string): StageId {
  const lower = text.toLowerCase();
  let bestStage: StageId = "other";
  let bestCount = 0;

  for (const stage of STAGES) {
    let count = 0;
    for (const keyword of stage.keywords) {
      if (lower.includes(keyword)) count += 1;
    }
    if (count > bestCount) {
      bestCount = count;
      bestStage = stage.id;
    }
  }

  return bestStage;
}

export function stageLabel(id: StageId): string {
  if (id === "other") return "Other";
  return STAGES.find((stage) => stage.id === id)?.label ?? id;
}
