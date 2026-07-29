import { describe, expect, it } from "vitest";
import { classifyStage, stageLabel } from "./stages";

describe("classifyStage", () => {
  it("classifies a delivery-related review", () => {
    expect(classifyStage("The courier was late and the parcel arrived damaged")).toBe("delivery");
  });

  it("classifies a support/returns-related review", () => {
    expect(classifyStage("Customer service was rude when I asked for a refund")).toBe(
      "support_returns",
    );
  });

  it("falls back to 'other' when no stage keywords match", () => {
    expect(classifyStage("Just a completely unrelated sentence about nothing in particular")).toBe(
      "other",
    );
  });

  it("returns a human-readable label for a stage id", () => {
    expect(stageLabel("delivery")).toBe("Delivery & Shipping");
    expect(stageLabel("other")).toBe("Other");
  });
});
