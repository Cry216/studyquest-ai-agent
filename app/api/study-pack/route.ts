import { NextResponse } from "next/server";
import { generateStudyPack } from "@/lib/ai/provider";
import type { StudyPackRequest } from "@/lib/types";

export const runtime = "nodejs";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  if (!isObject(body)) {
    return NextResponse.json(
      { error: "Request body must be an object." },
      { status: 400 },
    );
  }

  const studyPackRequest: StudyPackRequest = {
    topic: readString(body.topic),
    subject: readString(body.subject) || "Other",
    level: readString(body.level) || "Simple",
    explanationLanguage: readString(body.explanationLanguage) || "English",
  };

  if (!studyPackRequest.topic) {
    return NextResponse.json(
      { error: "Please enter a topic or paste study text." },
      { status: 400 },
    );
  }

  try {
    const studyPack = await generateStudyPack(studyPackRequest);
    return NextResponse.json(studyPack);
  } catch {
    return NextResponse.json(
      { error: "Study pack generation failed. Please try again." },
      { status: 500 },
    );
  }
}
