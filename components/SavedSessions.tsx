"use client";

import { useEffect, useMemo, useState } from "react";
import { Bot, History, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { ProgressDashboard } from "@/components/ProgressDashboard";
import { ProviderBadge } from "@/components/ProviderBadge";
import { StudyPackView } from "@/components/StudyPackView";
import { calculateProgressStats } from "@/lib/progress";
import {
  deleteStudySession,
  getExportRecords,
  getQuizAttempts,
  getSavedSessions,
} from "@/lib/storage";
import type { ExportRecord, QuizAttempt, SavedStudySession } from "@/lib/types";

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function SavedSessions() {
  const [sessions, setSessions] = useState<SavedStudySession[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [exportRecords, setExportRecords] = useState<ExportRecord[]>([]);
  const [activeSession, setActiveSession] = useState<SavedStudySession | null>(
    null,
  );

  const progressStats = useMemo(
    () => calculateProgressStats(sessions, quizAttempts, exportRecords),
    [exportRecords, quizAttempts, sessions],
  );

  useEffect(() => {
    function refreshSessions() {
      setSessions(getSavedSessions());
      setQuizAttempts(getQuizAttempts());
      setExportRecords(getExportRecords());
    }

    refreshSessions();
    window.addEventListener("studyquest:sessions-updated", refreshSessions);
    window.addEventListener("storage", refreshSessions);

    return () => {
      window.removeEventListener("studyquest:sessions-updated", refreshSessions);
      window.removeEventListener("storage", refreshSessions);
    };
  }, []);

  function deleteSession(id: string) {
    deleteStudySession(id);

    if (activeSession?.id === id) {
      setActiveSession(null);
    }

    setSessions(getSavedSessions());
    setQuizAttempts(getQuizAttempts());
    setExportRecords(getExportRecords());
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl p-5"
      >
        <div className="mb-5">
          <p className="mb-2 flex items-center gap-2 text-sm font-bold uppercase text-teal-100">
            <History size={16} />
            Local study history
          </p>
          <h1 className="text-4xl font-black text-white">Saved Sessions</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Sessions are stored in this browser with localStorage.
          </p>
        </div>

        <div className="mb-5">
          <ProgressDashboard stats={progressStats} />
        </div>

        {sessions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-6 text-sm leading-6 text-zinc-400">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100">
              <Bot />
            </span>
            No saved study sessions yet. Generate a learning pack and save it
            from the result dashboard.
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session, index) => (
              <motion.article
                key={session.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="rounded-2xl border border-white/10 bg-white/6 p-4"
              >
                <h2 className="break-words font-bold text-white">
                  {session.topic}
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  <ProviderBadge
                    provider={session.provider}
                    demoMode={session.demoMode}
                  />
                  <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1 text-xs font-bold text-zinc-100">
                    {session.subject}
                  </span>
                  <span className="rounded-full border border-orange-200/20 bg-orange-300/10 px-3 py-1 text-xs font-bold text-orange-100">
                    {session.level}
                  </span>
                </div>
                <p className="mt-3 text-xs font-medium text-zinc-500">
                  {formatDate(session.createdAt)}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <motion.button
                    type="button"
                    onClick={() => setActiveSession(session)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 rounded-2xl bg-teal-300 px-3 py-2 text-sm font-black text-zinc-950"
                  >
                    <Bot size={16} />
                    Open
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => deleteSession(session.id)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 rounded-2xl border border-red-300/25 bg-red-400/10 px-3 py-2 text-sm font-bold text-red-100"
                  >
                    <Trash2 size={16} />
                    Delete
                  </motion.button>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </motion.section>

      <div className="min-w-0">
        {activeSession ? (
          <StudyPackView pack={activeSession} allowSave={false} />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card flex min-h-[520px] items-center justify-center rounded-2xl p-8 text-center"
          >
            <div>
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100">
                <History size={30} />
              </span>
              <p className="mt-5 text-sm font-bold uppercase text-teal-100">
                Session preview
              </p>
              <h2 className="mt-2 text-3xl font-bold text-white">
                Open a saved learning pack
              </h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-zinc-400">
                Saved sessions keep the full study pack, quiz, flashcards, and
                visible agent execution timeline.
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
