import {
  createShapeId,
  toRichText,
  type Editor,
  type TLDefaultColorStyle,
  type TLShapeId,
} from "tldraw";
import type { JourneyModel, PainPoint, Stage } from "../analysis/types";

const STAGE_WIDTH = 420;
const STAGE_GAP = 140;
const STAGE_HEADER_HEIGHT = 80;
const NOTE_HEIGHT = 140;
const NOTE_GAP = 24;
const NOTE_MARGIN_X = 30;

export interface StageLayout {
  stageId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  painPointPositions: { x: number; y: number }[];
}

/**
 * Pure x/y layout math for the journey map, kept free of any tldraw import so it stays
 * unit-testable. Stages are arranged left-to-right; pain-point notes are stacked inside
 * each stage's frame. `painPointPositions` are relative to the stage's own frame (frame
 * children's x/y are frame-local in tldraw, not page-absolute), while `x`/`y` on the
 * layout itself are page-absolute, used to place the frame and connecting arrows.
 */
export function computeStageLayout(stages: Stage[]): StageLayout[] {
  return stages.map((stage, index) => {
    const x = index * (STAGE_WIDTH + STAGE_GAP);
    const painPointCount = Math.max(stage.painPoints.length, 1);
    const height = STAGE_HEADER_HEIGHT + painPointCount * (NOTE_HEIGHT + NOTE_GAP) + NOTE_GAP;

    const painPointPositions = stage.painPoints.map((_, i) => ({
      x: NOTE_MARGIN_X,
      y: STAGE_HEADER_HEIGHT + i * (NOTE_HEIGHT + NOTE_GAP) + NOTE_GAP,
    }));

    return { stageId: stage.id, x, y: 0, width: STAGE_WIDTH, height, painPointPositions };
  });
}

const SEVERITY_COLOR: Record<PainPoint["severity"], TLDefaultColorStyle> = {
  high: "red",
  medium: "orange",
  low: "yellow",
};

const SEVERITY_SIZE: Record<PainPoint["severity"], "s" | "m" | "l"> = {
  high: "l",
  medium: "m",
  low: "s",
};

/**
 * Builds the tldraw journey map: one frame per stage, note shapes for its pain points, and
 * bound arrows connecting stages in sequence (bound, not raw coordinates, so arrows stay
 * attached if the user drags a stage frame afterward).
 */
export function buildJourneyShapes(editor: Editor, model: JourneyModel): void {
  // Guards against React dev-mode double-invoking onMount (or any other double-call):
  // without this, a second pass would create an overlapping duplicate set of shapes.
  if (editor.getCurrentPageShapeIds().size > 0) return;

  const layouts = computeStageLayout(model.stages);

  editor.run(() => {
    const stageFrameIds = new Map<string, TLShapeId>();

    for (const [index, stage] of model.stages.entries()) {
      const layout = layouts[index];
      const frameId = createShapeId();
      stageFrameIds.set(stage.id, frameId);

      editor.createShape({
        id: frameId,
        type: "frame",
        x: layout.x,
        y: layout.y,
        props: {
          w: layout.width,
          h: layout.height,
          name: `${stage.label}  ·  ${stage.totalCount} reviews  ·  ${stage.negativeCount} negative`,
        },
      });

      stage.painPoints.forEach((painPoint, i) => {
        const pos = layout.painPointPositions[i];
        editor.createShape({
          id: createShapeId(),
          type: "note",
          x: pos.x,
          y: pos.y,
          parentId: frameId,
          props: {
            color: SEVERITY_COLOR[painPoint.severity],
            size: SEVERITY_SIZE[painPoint.severity],
            richText: toRichText(`${painPoint.phrase} (${painPoint.count})`),
          },
        });
      });
    }

    for (let i = 0; i < model.stages.length - 1; i++) {
      const fromFrameId = stageFrameIds.get(model.stages[i].id);
      const toFrameId = stageFrameIds.get(model.stages[i + 1].id);
      if (!fromFrameId || !toFrameId) continue;

      const fromLayout = layouts[i];
      const toLayout = layouts[i + 1];
      const arrowId = createShapeId();

      editor.createShape({
        id: arrowId,
        type: "arrow",
        x: fromLayout.x + fromLayout.width,
        y: 40,
        props: {
          start: { x: 0, y: 0 },
          end: { x: toLayout.x - (fromLayout.x + fromLayout.width), y: 0 },
        },
      });

      editor.createBinding({
        type: "arrow",
        fromId: arrowId,
        toId: fromFrameId,
        props: {
          terminal: "start",
          normalizedAnchor: { x: 1, y: 0.1 },
          isPrecise: false,
          isExact: false,
          snap: "none",
        },
      });

      editor.createBinding({
        type: "arrow",
        fromId: arrowId,
        toId: toFrameId,
        props: {
          terminal: "end",
          normalizedAnchor: { x: 0, y: 0.1 },
          isPrecise: false,
          isExact: false,
          snap: "none",
        },
      });
    }

    editor.zoomToFit();
  });
}
