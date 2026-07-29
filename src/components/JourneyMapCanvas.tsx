"use client";

import dynamic from "next/dynamic";
import "tldraw/tldraw.css";
import type { Editor } from "tldraw";
import { buildJourneyShapes } from "@/lib/tldraw/buildJourneyShapes";
import type { JourneyModel } from "@/lib/analysis/types";

const Tldraw = dynamic(() => import("tldraw").then((mod) => mod.Tldraw), { ssr: false });

interface JourneyMapCanvasProps {
  model: JourneyModel;
}

export function JourneyMapCanvas({ model }: JourneyMapCanvasProps) {
  function handleMount(editor: Editor) {
    buildJourneyShapes(editor, model);
  }

  return (
    <div className="absolute inset-0">
      <Tldraw onMount={handleMount} />
    </div>
  );
}
