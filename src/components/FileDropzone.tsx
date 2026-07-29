"use client";

import { useCallback, useRef, useState, type ChangeEvent, type DragEvent, type KeyboardEvent } from "react";

interface FileDropzoneProps {
  onFileRead: (contents: string) => void;
  error: string | null;
}

export function FileDropzone({ onFileRead, error }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const readFile = useCallback(
    (file: File) => {
      setLocalError(null);
      const looksLikeJson = file.name.toLowerCase().endsWith(".json") || file.type === "application/json";
      if (!looksLikeJson) {
        setLocalError("Please upload a .json file.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") onFileRead(reader.result);
      };
      reader.onerror = () => setLocalError("Couldn't read that file. Please try again.");
      reader.readAsText(file);
    },
    [onFileRead],
  );

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) readFile(file);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) readFile(file);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputRef.current?.click();
    }
  }

  const displayedError = error ?? localError;

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-label="Upload a JSON review export"
        className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-12 text-center transition-colors ${
          isDragging
            ? "border-indigo-500 bg-indigo-50"
            : "border-slate-300 bg-white hover:border-slate-400"
        }`}
      >
        <span className="text-4xl" aria-hidden>
          📄
        </span>
        <p className="text-lg font-medium text-slate-800">Drag and drop your reviews file here</p>
        <p className="text-sm text-slate-500">or click to browse — .json files only</p>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleInputChange}
        />
      </div>
      {displayedError && (
        <p className="mt-3 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{displayedError}</p>
      )}
    </div>
  );
}
