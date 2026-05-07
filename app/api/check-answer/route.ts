import { NextResponse } from "next/server";
import { evaluateStudentAnswer } from "@/lib/ai/provider";
import type { AnswerCheckRequest } from "@/lib/types";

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

  const answerCheckRequest: AnswerCheckRequest = {
    topic: readString(body.topic),
    subject: readString(body.subject) || "Other",
    level: readString(body.level) || "Simple",
    idealAnswer: readString(body.idealAnswer) || readString(body.oralAnswer),
    studentAnswer: readString(body.studentAnswer) || readString(body.answer),
  };

  if (!answerCheckRequest.topic || !answerCheckRequest.studentAnswer) {
    return NextResponse.json(
      { error: "Topic and student answer are required." },
      { status: 400 },
    );
  }

  try {
    const evaluation = await evaluateStudentAnswer(answerCheckRequest);
    return NextResponse.json(evaluation);
  } catch {
    return NextResponse.json(
      { error: "Answer evaluation failed. Please try again." },
      { status: 500 },
    );
  }
}
