import { evaluateAnswerDemo, generateDemoStudyPack } from "@/lib/ai/demoProvider";
import {
  evaluateGeminiAnswer,
  generateGeminiStudyPack,
} from "@/lib/ai/geminiProvider";
import type {
  AnswerCheckRequest,
  AnswerFeedback,
  StudyPack,
  StudyPackRequest,
} from "@/lib/types";

function sanitizeRequest(request: StudyPackRequest): StudyPackRequest {
  return {
    topic: request.topic.trim(),
    subject: request.subject.trim() || "Other",
    level: request.level.trim() || "Simple",
    explanationLanguage: request.explanationLanguage?.trim() || "English",
  };
}

export async function generateStudyPack(
  request: StudyPackRequest,
): Promise<StudyPack> {
  const sanitizedRequest = sanitizeRequest(request);

  if (!process.env.GEMINI_API_KEY) {
    return generateDemoStudyPack(sanitizedRequest);
  }

  try {
    return await generateGeminiStudyPack(sanitizedRequest);
  } catch (error) {
    console.error("Gemini generation failed. Falling back to demo mode.", error);
    return generateDemoStudyPack(sanitizedRequest);
  }
}

export async function evaluateStudentAnswer(
  request: AnswerCheckRequest,
): Promise<AnswerFeedback> {
  const sanitizedRequest: AnswerCheckRequest = {
    ...request,
    studentAnswer: request.studentAnswer.trim(),
    idealAnswer: request.idealAnswer.trim(),
  };

  if (!process.env.GEMINI_API_KEY) {
    return evaluateAnswerDemo(
      sanitizedRequest.studentAnswer,
      sanitizedRequest.idealAnswer,
    );
  }

  try {
    return await evaluateGeminiAnswer(sanitizedRequest);
  } catch (error) {
    console.error("Gemini answer evaluation failed. Falling back to demo mode.", error);
    return evaluateAnswerDemo(
      sanitizedRequest.studentAnswer,
      sanitizedRequest.idealAnswer,
    );
  }
}
