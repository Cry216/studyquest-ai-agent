"use client";

import { useRef, useState } from "react";
import { AlertCircle, FileText, ImageIcon, Loader2, Upload } from "lucide-react";
import { motion } from "framer-motion";
import type { ExtractContentResponse } from "@/lib/types";

const ACCEPTED_FILE_TYPES = ".txt,.pdf,.png,.jpg,.jpeg,.webp,.md";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

interface FileUploadProps {
  onExtracted: (text: string, response: ExtractContentResponse) => void;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isExtractResponse(value: unknown): value is ExtractContentResponse {
  return (
    isObject(value) &&
    typeof value.text === "string" &&
    typeof value.fileName === "string" &&
    typeof value.mimeType === "string" &&
    (value.provider === "gemini" || value.provider === "demo") &&
    typeof value.demoMode === "boolean" &&
    typeof value.message === "string"
  );
}

export function FileUpload({ onExtracted }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);

  async function extractFile(file: File | undefined) {
    if (!file) {
      return;
    }

    setError("");
    setMessage("");
    setFileName(file.name);

    if (file.size > MAX_FILE_SIZE) {
      setError("File is too large. Upload a file under 5MB.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    setIsExtracting(true);

    try {
      const response = await fetch("/api/extract-content", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as unknown;

      if (!response.ok) {
        const responseError =
          isObject(data) && typeof data.error === "string"
            ? data.error
            : "Could not extract content from this file.";
        throw new Error(responseError);
      }

      if (!isExtractResponse(data)) {
        throw new Error("The extraction response was incomplete.");
      }

      setMessage(data.message);
      onExtracted(data.text, data);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Extraction failed. Try another file.",
      );
    } finally {
      setIsExtracting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border p-4 transition ${
        isDragging
          ? "border-teal-300/50 bg-teal-300/10"
          : "border-white/10 bg-white/6"
      }`}
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        event.preventDefault();
        setIsDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        void extractFile(event.dataTransfer.files[0]);
      }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-white">
            <FileText size={16} />
            Upload textbook page, PDF notes, or image
          </p>
          <p className="mt-1 text-xs leading-5 text-zinc-400">
            Supports TXT, PDF, PNG, JPG, JPEG, and WEBP. Images use Gemini
            extraction when available.
          </p>
          {fileName ? (
            <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-zinc-300">
              <ImageIcon size={14} />
              {fileName}
            </p>
          ) : null}
        </div>

        <motion.button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isExtracting}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-4 py-2 text-sm font-bold text-zinc-100 transition hover:border-teal-300/40 hover:bg-teal-300/10 disabled:text-zinc-500"
        >
          {isExtracting ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Upload size={16} />
          )}
          {isExtracting ? "Extracting..." : "Choose file"}
        </motion.button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_FILE_TYPES}
        className="sr-only"
        onChange={(event) => {
          void extractFile(event.target.files?.[0]);
          event.currentTarget.value = "";
        }}
      />

      {message ? (
        <p className="mt-3 rounded-2xl border border-teal-300/20 bg-teal-300/10 px-3 py-2 text-xs font-semibold text-teal-100">
          {message}
        </p>
      ) : null}

      {error ? (
        <p className="mt-3 flex items-center gap-2 rounded-2xl border border-red-300/25 bg-red-400/10 px-3 py-2 text-xs font-semibold text-red-100">
          <AlertCircle size={14} />
          {error}
        </p>
      ) : null}
    </motion.div>
  );
}
