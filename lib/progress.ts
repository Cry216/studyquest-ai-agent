"use client";

import type {
  ExportRecord,
  ProgressStats,
  QuizAttempt,
  SavedStudySession,
  SubjectProgress,
} from "@/lib/types";

function formatRecentActivity(timestamp: number | null): string | null {
  if (!timestamp) {
    return null;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestamp));
}

function average(values: number[]): number | null {
  if (values.length === 0) {
    return null;
  }

  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}

function getMostFrequentSubject(sessions: SavedStudySession[]): string | null {
  if (sessions.length === 0) {
    return null;
  }

  const counts = new Map<string, number>();

  for (const session of sessions) {
    counts.set(session.subject, (counts.get(session.subject) ?? 0) + 1);
  }

  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

function getSubjectProgress(
  sessions: SavedStudySession[],
  attempts: QuizAttempt[],
): SubjectProgress[] {
  const subjects = new Set([
    ...sessions.map((session) => session.subject),
    ...attempts.map((attempt) => attempt.subject),
  ]);

  return Array.from(subjects)
    .map((subject) => {
      const subjectSessions = sessions.filter((session) => session.subject === subject);
      const subjectAttempts = attempts.filter((attempt) => attempt.subject === subject);

      return {
        subject,
        sessions: subjectSessions.length,
        quizzes: subjectAttempts.length,
        averageScore: average(subjectAttempts.map((attempt) => attempt.percentage)),
        flashcards: subjectSessions.reduce(
          (total, session) => total + session.flashcards.length,
          0,
        ),
      };
    })
    .sort((a, b) => b.sessions - a.sessions || b.quizzes - a.quizzes);
}

function getBestSubject(progress: SubjectProgress[]): string | null {
  return (
    progress
      .filter((subject) => subject.averageScore !== null)
      .sort((a, b) => (b.averageScore ?? 0) - (a.averageScore ?? 0))[0]?.subject ??
    null
  );
}

export function calculateProgressStats(
  sessions: SavedStudySession[],
  attempts: QuizAttempt[],
  exports: ExportRecord[],
): ProgressStats {
  const subjectDistribution = getSubjectProgress(sessions, attempts);
  const recentTimestamp = [...sessions, ...attempts, ...exports]
    .map((item) => new Date(item.createdAt).getTime())
    .filter((timestamp) => !Number.isNaN(timestamp))
    .sort((a, b) => b - a)[0];

  return {
    totalSessions: sessions.length,
    totalQuizzes: attempts.length,
    averageQuizScore: average(attempts.map((attempt) => attempt.percentage)),
    bestSubject: getBestSubject(subjectDistribution),
    mostStudiedSubject: getMostFrequentSubject(sessions),
    recentActivity: formatRecentActivity(recentTimestamp ?? null),
    flashcardsGenerated: sessions.reduce(
      (total, session) => total + session.flashcards.length,
      0,
    ),
    studyPacksExported: exports.length,
    subjectDistribution,
  };
}
