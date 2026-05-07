import { GoogleGenAI } from "@google/genai";
import type { ExtractContentResponse, StudyPackProvider } from "@/lib/types";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

const SUPPORTED_MIME_TYPES = new Set([
  "text/plain",
  "text/markdown",
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

const SUPPORTED_EXTENSIONS = new Set([
  "txt",
  "md",
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "webp",
]);

interface ExtractFileInput {
  fileName: string;
  mimeType: string;
  bytes: Uint8Array;
}

function getExtension(fileName: string): string {
  return fileName.split(".").pop()?.toLowerCase() ?? "";
}

function normalizeMimeType(fileName: string, mimeType: string): string {
  const extension = getExtension(fileName);

  if (mimeType) {
    return mimeType;
  }

  if (extension === "md") {
    return "text/markdown";
  }

  if (extension === "txt") {
    return "text/plain";
  }

  if (extension === "jpg" || extension === "jpeg") {
    return "image/jpeg";
  }

  if (extension === "png") {
    return "image/png";
  }

  if (extension === "webp") {
    return "image/webp";
  }

  if (extension === "pdf") {
    return "application/pdf";
  }

  return "application/octet-stream";
}

function createResponse({
  text,
  fileName,
  mimeType,
  provider,
  demoMode,
  message,
}: {
  text: string;
  fileName: string;
  mimeType: string;
  provider: StudyPackProvider;
  demoMode: boolean;
  message: string;
}): ExtractContentResponse {
  return {
    text,
    fileName,
    mimeType,
    provider,
    demoMode,
    message,
  };
}

async function extractImageWithGemini({
  fileName,
  mimeType,
  bytes,
}: ExtractFileInput): Promise<ExtractContentResponse> {
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL,
    contents: [
      {
        text: [
          "Extract readable educational study content from this image.",
          "Focus on textbook text, handwritten notes, formulas, headings, and definitions.",
          "Return clean plain text only. Do not add commentary.",
        ].join(" "),
      },
      {
        inlineData: {
          mimeType,
          data: Buffer.from(bytes).toString("base64"),
        },
      },
    ],
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error("Gemini did not return extracted image text.");
  }

  return createResponse({
    text,
    fileName,
    mimeType,
    provider: "gemini",
    demoMode: false,
    message: "Image content extracted with Gemini vision.",
  });
}

export async function extractFileContent({
  fileName,
  mimeType,
  bytes,
}: ExtractFileInput): Promise<ExtractContentResponse> {
  const normalizedMimeType = normalizeMimeType(fileName, mimeType);
  const extension = getExtension(fileName);

  if (bytes.byteLength > MAX_FILE_SIZE) {
    throw new Error("File is too large. Upload a file under 5MB.");
  }

  if (
    !SUPPORTED_MIME_TYPES.has(normalizedMimeType) &&
    !SUPPORTED_EXTENSIONS.has(extension)
  ) {
    throw new Error("Unsupported file type. Upload TXT, PDF, PNG, JPG, JPEG, or WEBP.");
  }

  if (extension === "txt" || extension === "md" || normalizedMimeType.startsWith("text/")) {
    const text = new TextDecoder("utf-8").decode(bytes).trim();

    if (!text) {
      throw new Error("The text file did not contain readable content.");
    }

    return createResponse({
      text,
      fileName,
      mimeType: normalizedMimeType,
      provider: "demo",
      demoMode: false,
      message: "Text content extracted locally.",
    });
  }

  if (extension === "pdf" || normalizedMimeType === "application/pdf") {
    return createResponse({
      text: [
        `PDF uploaded: ${fileName}`,
        "PDF extraction is not available in this MVP demo pipeline.",
        "Paste the relevant textbook passage here, or replace this placeholder with copied PDF text before generating a study pack.",
      ].join("\n\n"),
      fileName,
      mimeType: normalizedMimeType,
      provider: "demo",
      demoMode: true,
      message: "PDF extraction is not available in demo mode.",
    });
  }

  if (normalizedMimeType.startsWith("image/")) {
    if (!process.env.GEMINI_API_KEY) {
      return createResponse({
        text: [
          `Image uploaded: ${fileName}`,
          "Demo extraction: this looks like a textbook or notes image. Add or paste the readable content here, then generate the study pack.",
          "With GEMINI_API_KEY configured, StudyQuest extracts image text server-side using Gemini vision.",
        ].join("\n\n"),
        fileName,
        mimeType: normalizedMimeType,
        provider: "demo",
        demoMode: true,
        message: "Image extraction is running in demo mode because GEMINI_API_KEY is missing.",
      });
    }

    return extractImageWithGemini({
      fileName,
      mimeType: normalizedMimeType,
      bytes,
    });
  }

  throw new Error("Unsupported file type.");
}
