"use client";

import {
  Activity,
  BarChart3,
  ClipboardCheck,
  Download,
  History,
  Layers,
  Medal,
  Target,
  TrendingUp,
} from "lucide-react";
import { motion } from "framer-motion";
import type { ProgressStats } from "@/lib/types";

interface ProgressDashboardProps {
  stats: ProgressStats;
}

function formatPercent(value: number | null): string {
  return value === null ? "--" : `${value}%`;
}

function getScoreTone(score: number | null): string {
  if (score === null) {
    return "bg-white/10";
  }

  if (score >= 80) {
    return "bg-teal-300";
  }

  if (score >= 55) {
    return "bg-orange-200";
  }

  return "bg-red-300";
}

export function ProgressDashboard({ stats }: ProgressDashboardProps) {
  const hasActivity =
    stats.totalSessions > 0 ||
    stats.totalQuizzes > 0 ||
    stats.studyPacksExported > 0;
  const maxSubjectSessions = Math.max(
    1,
    ...stats.subjectDistribution.map((subject) => subject.sessions),
  );

  const cards = [
    {
      label: "Total study sessions",
      value: String(stats.totalSessions),
      detail: "Saved learning packs",
      icon: History,
    },
    {
      label: "Total quizzes completed",
      value: String(stats.totalQuizzes),
      detail: "Checked quiz attempts",
      icon: ClipboardCheck,
    },
    {
      label: "Average quiz score",
      value: formatPercent(stats.averageQuizScore),
      detail: stats.averageQuizScore === null ? "No attempts yet" : "Across all attempts",
      icon: TrendingUp,
    },
    {
      label: "Best subject",
      value: stats.bestSubject ?? "--",
      detail: "Highest quiz average",
      icon: Medal,
    },
    {
      label: "Most studied subject",
      value: stats.mostStudiedSubject ?? "--",
      detail: "By saved sessions",
      icon: Target,
    },
    {
      label: "Recent activity",
      value: stats.recentActivity ?? "No activity yet",
      detail: "Latest local event",
      icon: Activity,
      compact: true,
    },
    {
      label: "Flashcards generated",
      value: String(stats.flashcardsGenerated),
      detail: "Across saved packs",
      icon: Layers,
    },
    {
      label: "Study packs exported",
      value: String(stats.studyPacksExported),
      detail: "PDF or text downloads",
      icon: Download,
    },
  ];

  return (
    <motion.section
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.04,
          },
        },
      }}
      className="space-y-5"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map((card) => (
          <motion.div
            key={card.label}
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0 },
            }}
            whileHover={{ y: -3 }}
            className="rounded-2xl border border-white/10 bg-white/6 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase text-zinc-500">
                  {card.label}
                </p>
                <p
                  className={`mt-2 break-words font-black text-white ${
                    card.compact ? "text-sm leading-5" : "text-2xl"
                  }`}
                >
                  {card.value}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100 ring-1 ring-teal-200/20">
                <card.icon size={18} />
              </span>
            </div>
            <p className="mt-3 text-xs leading-5 text-zinc-500">
              {card.detail}
            </p>
          </motion.div>
        ))}
      </div>

      {!hasActivity ? (
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 14 },
            visible: { opacity: 1, y: 0 },
          }}
          className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-5"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100">
            <BarChart3 />
          </span>
          <h2 className="mt-4 text-lg font-bold text-white">
            Progress dashboard is ready
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Save a session, check quiz answers, and export a study pack to fill
            this dashboard with real local progress data.
          </p>
        </motion.div>
      ) : null}

      <motion.div
        variants={{
          hidden: { opacity: 0, y: 14 },
          visible: { opacity: 1, y: 0 },
        }}
        className="rounded-2xl border border-white/10 bg-white/6 p-4"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase text-teal-100">
              Subject distribution
            </p>
            <h2 className="mt-1 text-lg font-bold text-white">
              What you study most
            </h2>
          </div>
          <BarChart3 className="text-teal-100" size={22} />
        </div>

        {stats.subjectDistribution.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/15 bg-black/20 p-4 text-sm leading-6 text-zinc-400">
            No subject data yet. Saved study sessions will appear here.
          </p>
        ) : (
          <div className="space-y-3">
            {stats.subjectDistribution.map((subject) => {
              const width = Math.max(
                8,
                Math.round((subject.sessions / maxSubjectSessions) * 100),
              );

              return (
                <div key={subject.subject}>
                  <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                    <span className="font-bold text-white">{subject.subject}</span>
                    <span className="text-xs font-semibold text-zinc-400">
                      {subject.sessions} sessions · {subject.flashcards} cards
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-black/35">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${width}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-teal-300 to-orange-200"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      <motion.div
        variants={{
          hidden: { opacity: 0, y: 14 },
          visible: { opacity: 1, y: 0 },
        }}
        className="rounded-2xl border border-white/10 bg-white/6 p-4"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase text-orange-100">
              Performance summary
            </p>
            <h2 className="mt-1 text-lg font-bold text-white">
              Quiz readiness signal
            </h2>
          </div>
          <TrendingUp className="text-orange-100" size={22} />
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-zinc-300">
              Average score
            </span>
            <span className="text-lg font-black text-white">
              {formatPercent(stats.averageQuizScore)}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stats.averageQuizScore ?? 0}%` }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              className={`h-full rounded-full ${getScoreTone(stats.averageQuizScore)}`}
            />
          </div>
          <p className="mt-3 text-xs leading-5 text-zinc-500">
            {stats.averageQuizScore === null
              ? "Complete a quiz to start measuring performance."
              : "Scores are stored locally when you check quiz answers."}
          </p>
        </div>
      </motion.div>
    </motion.section>
  );
}
