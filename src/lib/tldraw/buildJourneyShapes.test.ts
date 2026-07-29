import { describe, expect, it } from "vitest";
import { computeStageLayout } from "./buildJourneyShapes";
import type { Stage } from "../analysis/types";

function stage(id: string, painPointCount: number): Stage {
  return {
    id: id as Stage["id"],
    label: id,
    totalCount: 10,
    positiveCount: 5,
    neutralCount: 2,
    negativeCount: 3,
    painPoints: Array.from({ length: painPointCount }, (_, i) => ({
      id: `pp-${i}`,
      phrase: `phrase ${i}`,
      count: 3,
      severity: "medium" as const,
      sampleQuotes: [],
    })),
  };
}

describe("computeStageLayout", () => {
  it("arranges stages left-to-right with no overlap", () => {
    const layouts = computeStageLayout([stage("delivery", 2), stage("payment", 1)]);

    expect(layouts).toHaveLength(2);
    expect(layouts[0].x).toBeLessThan(layouts[1].x);
    expect(layouts[1].x).toBeGreaterThanOrEqual(layouts[0].x + layouts[0].width);
  });

  it("positions one pain-point note per pain point, relative to its own frame's bounds", () => {
    // Frame children in tldraw use frame-local coordinates, not page-absolute ones, so these
    // positions must stay within [0, width) / [0, height) regardless of the stage's page position.
    const layouts = computeStageLayout([stage("delivery", 3)]);
    const [layout] = layouts;

    expect(layout.painPointPositions).toHaveLength(3);
    for (const pos of layout.painPointPositions) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThan(layout.width);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeLessThan(layout.height);
    }
  });

  it("keeps pain-point positions frame-relative regardless of the stage's page position", () => {
    const layouts = computeStageLayout([stage("awareness", 1), stage("delivery", 1)]);
    expect(layouts[0].painPointPositions[0].x).toEqual(layouts[1].painPointPositions[0].x);
  });

  it("gives a stage with zero pain points a sensible minimum height", () => {
    const layouts = computeStageLayout([stage("other", 0)]);
    expect(layouts[0].height).toBeGreaterThan(0);
    expect(layouts[0].painPointPositions).toHaveLength(0);
  });
});
