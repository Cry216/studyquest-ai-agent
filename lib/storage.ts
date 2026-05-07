"use client";

import type {
  ExportRecord,
  QuizAttempt,
  SavedStudySession,
  StudyPack,
} from "@/lib/types";

const STORAGE_KEY = "studyquest-ai-agent:sessions";
const QUIZ_ATTEMPTS_KEY = "studyquest-ai-agent:quiz-attempts";
const EXPORT_RECORDS_KEY = "studyquest-ai-agent:export-records";
const MAX_SESSIONS = 30;
const MAX_QUIZ_ATTEMPTS = 80;
const MAX_EXPORT_RECORDS = 80;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function isSavedStudySession(value: unknown): value is SavedStudySession {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.topic === "string" &&
    typeof value.subject === "string" &&
    typeof value.level === "string" &&
    typeof value.summary === "string" &&
    typeof value.simpleExplanation === "string" &&
    Array.isArray(value.importantTerms) &&
    Array.isArray(value.flashcards) &&
    Array.isArray(value.quiz) &&
    typeof value.oralAnswer === "string" &&
    Array.isArray(value.studyPlan) &&
    Array.isArray(value.agentSteps)
  );
}

function normalizeSession(value: SavedStudySession): SavedStudySession {
  const record = value as SavedStudySession & {
    provider?: string;
    demoMode?: boolean;
  };

  return {
    ...value,
    explanationLanguage: value.explanationLanguage || "English",
    provider: record.provider === "gemini" ? "gemini" : "demo",
    demoMode:
      typeof record.demoMode === "boolean"
        ? record.demoMode
        : record.provider !== "gemini",
  };
}

function createSessionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getSavedSessions(): SavedStudySession[] {
  if (!canUseStorage()) {
    return [];
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isSavedStudySession).map(normalizeSession);
  } catch {
    return [];
  }
}

export function saveStudySession(pack: StudyPack): SavedStudySession {
  const session: SavedStudySession = {
    ...pack,
    id: createSessionId(),
    createdAt: new Date().toISOString(),
  };

  if (!canUseStorage()) {
    return session;
  }

  const sessions = getSavedSessions();
  const nextSessions = [session, ...sessions].slice(0, MAX_SESSIONS);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSessions));
  window.dispatchEvent(new Event("studyquest:sessions-updated"));

  return session;
}

export function deleteStudySession(id: string): void {
  if (!canUseStorage()) {
    return;
  }

  const nextSessions = getSavedSessions().filter((session) => session.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSessions));
  window.dispatchEvent(new Event("studyquest:sessions-updated"));
}

export function clearStudySessions(): void {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("studyquest:sessions-updated"));
}

function isQuizAttempt(value: unknown): value is QuizAttempt {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.topic === "string" &&
    typeof value.subject === "string" &&
    typeof value.score === "number" &&
    typeof value.total === "number" &&
    typeof value.percentage === "number" &&
    typeof value.createdAt === "string"
  );
}

function getStudyPackSessionId(pack: StudyPack): string | undefined {
  const possibleSession = pack as StudyPack & { id?: unknown };
  return typeof possibleSession.id === "string" ? possibleSession.id : undefined;
}

export function getQuizAttempts(): QuizAttempt[] {
  if (!canUseStorage()) {
    return [];
  }

  const raw = window.localStorage.getItem(QUIZ_ATTEMPTS_KEY);

  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as unknown;

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isQuizAttempt);
  } catch {
    return [];
  }
}

export function recordQuizAttempt(
  pack: StudyPack,
  score: number,
  total: number,
): QuizAttempt {
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const attempt: QuizAttempt = {
    id: createSessionId(),
    sessionId: getStudyPackSessionId(pack),
    topic: pack.topic,
    subject: pack.subject,
    score,
    total,
    percentage,
    createdAt: new Date().toISOString(),
  };

  if (!canUseStorage()) {
    return attempt;
  }

  const attempts = getQuizAttempts();
  const nextAttempts = [attempt, ...attempts].slice(0, MAX_QUIZ_ATTEMPTS);
  window.localStorage.setItem(QUIZ_ATTEMPTS_KEY, JSON.stringify(nextAttempts));
  window.dispatchEvent(new Event("studyquest:sessions-updated"));

  return attempt;
}

function isExportRecord(value: unknown): value is ExportRecord {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.topic === "string" &&
    typeof value.subject === "string" &&
    (value.format === "pdf" || value.format === "txt") &&
    typeof value.createdAt === "string"
  );
}

export function getExportRecords(): ExportRecord[] {
  if (!canUseStorage()) {
    return [];
  }

  const raw = window.localStorage.getItem(EXPORT_RECORDS_KEY);

  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as unknown;

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isExportRecord);
  } catch {
    return [];
  }
}

export function recordStudyPackExport(
  pack: StudyPack,
  format: "pdf" | "txt",
): ExportRecord {
  const exportRecord: ExportRecord = {
    id: createSessionId(),
    sessionId: getStudyPackSessionId(pack),
    topic: pack.topic,
    subject: pack.subject,
    format,
    createdAt: new Date().toISOString(),
  };

  if (!canUseStorage()) {
    return exportRecord;
  }

  const records = getExportRecords();
  const nextRecords = [exportRecord, ...records].slice(0, MAX_EXPORT_RECORDS);
  window.localStorage.setItem(EXPORT_RECORDS_KEY, JSON.stringify(nextRecords));
  window.dispatchEvent(new Event("studyquest:sessions-updated"));

  return exportRecord;
}
