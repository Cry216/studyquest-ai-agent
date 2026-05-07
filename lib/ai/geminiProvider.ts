import { GoogleGenAI } from "@google/genai";
import {
  answerEvaluationJsonSchema,
  studyPackJsonSchema,
  validateAnswerEvaluation,
  validateStudyPack,
} from "@/lib/ai/jsonValidator";
import type {
  AnswerCheckRequest,
  AnswerFeedback,
  StudyPack,
  StudyPackRequest,
} from "@/lib/types";

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

function buildPrompt(request: StudyPackRequest): string {
  return [
    "You are StudyQuest AI Agent, a premium AI study agent for students.",
    "Generate a complete learning pack from the user's topic or pasted study text.",
    "",
    `Topic or study text: ${request.topic}`,
    `Subject: ${request.subject}`,
    `Study level: ${request.level}`,
    `Simple explanation language: ${request.explanationLanguage ?? "English"}`,
    "",
    "Return strict JSON only. Do not use Markdown. Do not include explanations outside the JSON object.",
    "The JSON must exactly match the response schema.",
    "Use provider: \"gemini\" and demoMode: false.",
    "Set explanationLanguage to the requested simple explanation language.",
    "Write simpleExplanation in the requested language. Keep summary, terms, quiz, oralAnswer, and studyPlan in English unless the user input itself is primarily Russian.",
    "Create 5 important terms, 5 flashcards, 5 quiz questions, and 5 study plan steps.",
    "For every quiz item, correctAnswer must exactly match one string from options.",
    "The agentSteps array must include these tools in order: analyzeTopicTool, summarizeTool, explainSimplyTool, extractKeyTermsTool, generateFlashcardsTool, generateQuizTool, generateOralAnswerTool, buildStudyPlanTool, checkQualityTool.",
    "Use status \"done\" for successful steps and use clear descriptions that explain what each internal tool completed.",
  ].join("\n");
}

export async function generateGeminiStudyPack(
  request: StudyPackRequest,
): Promise<StudyPack> {
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL,
    contents: buildPrompt(request),
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: studyPackJsonSchema,
    },
  });

  const text = response.text;

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  const parsed = JSON.parse(text) as unknown;
  const validated = validateStudyPack(parsed, "gemini");

  if (!validated) {
    throw new Error("Gemini response did not match the StudyQuest schema.");
  }

  return {
    ...validated,
    topic: request.topic.trim(),
    subject: request.subject,
    level: request.level,
    provider: "gemini",
    demoMode: false,
  };
}

function buildAnswerPrompt(request: AnswerCheckRequest): string {
  return [
    "You are StudyQuest AI Agent evaluating a student's typed oral/written answer.",
    "Return one score from 0 to 100 and concise feedback on clarity, completeness, correctness, missing points, and improvement.",
    "Return strict JSON only. Do not use Markdown. Do not include explanations outside the JSON object.",
    "Use provider: \"gemini\" and demoMode: false.",
    "",
    `Topic: ${request.topic}`,
    `Subject: ${request.subject}`,
    `Level: ${request.level}`,
    `Ideal answer: ${request.idealAnswer}`,
    "",
    `Student answer: ${request.studentAnswer}`,
    "",
    "The improvedAnswer should be a polished version of the student's answer, not a long essay.",
  ].join("\n");
}

export async function evaluateGeminiAnswer(
  request: AnswerCheckRequest,
): Promise<AnswerFeedback> {
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL,
    contents: buildAnswerPrompt(request),
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: answerEvaluationJsonSchema,
    },
  });

  const text = response.text;

  if (!text) {
    throw new Error("Gemini returned an empty answer evaluation.");
  }

  const parsed = JSON.parse(text) as unknown;
  const validated = validateAnswerEvaluation(parsed, "gemini");

  if (!validated) {
    throw new Error("Gemini answer evaluation did not match the schema.");
  }

  return {
    ...validated,
    provider: "gemini",
    demoMode: false,
  };
}
