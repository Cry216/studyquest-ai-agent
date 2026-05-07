"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  BookOpen,
  Bot,
  Brain,
  ClipboardCheck,
  GraduationCap,
  Layers,
  Save,
  Sparkles,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";
import { AgentSteps } from "@/components/AgentSteps";
import { AnswerPractice } from "@/components/AnswerPractice";
import { CopyButton } from "@/components/CopyButton";
import { ExportButton } from "@/components/ExportButton";
import { Flashcards } from "@/components/Flashcards";
import { ProviderBadge } from "@/components/ProviderBadge";
import { QuizBlock } from "@/components/QuizBlock";
import { recordQuizAttempt, saveStudySession } from "@/lib/storage";
import type { StudyPack } from "@/lib/types";

type TabId =
  | "summary"
  | "explanation"
  | "terms"
  | "flashcards"
  | "quiz"
  | "oral"
  | "plan"
  | "answer"
  | "agent";

const TABS: { id: TabId; label: string; icon: typeof Brain }[] = [
  { id: "summary", label: "Summary", icon: Brain },
  { id: "explanation", label: "Simple Explanation", icon: Sparkles },
  { id: "terms", label: "Important Terms", icon: Layers },
  { id: "flashcards", label: "Flashcards", icon: BookOpen },
  { id: "quiz", label: "Quiz", icon: Zap },
  { id: "oral", label: "Oral Answer", icon: GraduationCap },
  { id: "plan", label: "Study Plan", icon: Save },
  { id: "answer", label: "Answer Practice", icon: ClipboardCheck },
  { id: "agent", label: "Agent Execution", icon: Bot },
];

interface StudyPackViewProps {
  pack: StudyPack;
  allowSave?: boolean;
}

export function StudyPackView({ pack, allowSave = true }: StudyPackViewProps) {
  const [activeTab, setActiveTab] = useState<TabId>("summary");
  const [message, setMessage] = useState("");

  const termPreview = useMemo(
    () => pack.importantTerms.map((term) => term.term).slice(0, 3).join(", "),
    [pack.importantTerms],
  );

  function saveSession() {
    const session = saveStudySession(pack);
    setMessage(`Saved ${session.topic.slice(0, 52)}`);
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="glass-card overflow-hidden rounded-2xl"
    >
      <header className="border-b border-white/10 p-5">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap gap-2">
              <ProviderBadge provider={pack.provider} demoMode={pack.demoMode} />
              <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1 text-xs font-bold text-zinc-100">
                {pack.subject}
              </span>
              <span className="rounded-full border border-orange-200/20 bg-orange-300/10 px-3 py-1 text-xs font-bold text-orange-100">
                {pack.level}
              </span>
              <span className="rounded-full border border-sky-200/20 bg-sky-300/10 px-3 py-1 text-xs font-bold text-sky-100">
                Explain: {pack.explanationLanguage}
              </span>
            </div>
            <h2 className="break-words text-3xl font-black text-white">
              {pack.topic}
            </h2>
            {termPreview ? (
              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Key terms: {termPreview}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <CopyButton
              label="Copy summary"
              text={pack.summary}
              onCopied={setMessage}
            />
            <CopyButton
              label="Copy oral"
              text={pack.oralAnswer}
              onCopied={setMessage}
            />
            {allowSave ? (
              <motion.button
                type="button"
                onClick={saveSession}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-teal-300 to-orange-200 px-4 py-2 text-sm font-black text-zinc-950"
              >
                <Save size={16} />
                Save
              </motion.button>
            ) : null}
            <ExportButton pack={pack} onExport={setMessage} />
          </div>
        </div>

        {message ? (
          <p className="mt-3 text-sm font-semibold text-teal-100">{message}</p>
        ) : null}
      </header>

      <div className="border-b border-white/10 p-3">
        <div
          role="tablist"
          aria-label="Study pack sections"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {TABS.map((tab) => {
            const isActive = tab.id === activeTab;

            return (
              <motion.button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`inline-flex whitespace-nowrap rounded-2xl px-3 py-2 text-sm font-bold transition ${
                  isActive
                    ? "bg-teal-300 text-zinc-950"
                    : "border border-white/10 bg-white/7 text-zinc-200 hover:border-teal-300/40"
                }`}
              >
                <tab.icon className="mr-2" size={16} />
                {tab.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="p-5"
      >
        {activeTab === "summary" ? (
          <Section title="AI Summary" icon={Brain}>
            <p className="leading-8 text-zinc-300">{pack.summary}</p>
          </Section>
        ) : null}

        {activeTab === "explanation" ? (
          <Section title="Simple Explanation" icon={Sparkles}>
            <p className="leading-8 text-zinc-300">{pack.simpleExplanation}</p>
          </Section>
        ) : null}

        {activeTab === "terms" ? (
          <Section title="Important Terms" icon={Layers}>
            <div className="grid gap-3 md:grid-cols-2">
              {pack.importantTerms.map((term, index) => (
                <motion.div
                  key={`${term.term}-${term.definition}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-2xl border border-white/10 bg-white/6 p-4"
                >
                  <h4 className="font-bold text-white">{term.term}</h4>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">
                    {term.definition}
                  </p>
                </motion.div>
              ))}
            </div>
          </Section>
        ) : null}

        {activeTab === "flashcards" ? (
          <Flashcards
            key={`${pack.topic}-${pack.summary}-flashcards`}
            flashcards={pack.flashcards}
          />
        ) : null}

        {activeTab === "quiz" ? (
          <QuizBlock
            key={`${pack.topic}-${pack.summary}-quiz`}
            questions={pack.quiz}
            onScore={(score, total) => {
              recordQuizAttempt(pack, score, total);
              setMessage(`Quiz score saved: ${score}/${total}`);
            }}
          />
        ) : null}

        {activeTab === "oral" ? (
          <Section title="Oral Answer" icon={GraduationCap}>
            <div className="rounded-2xl border border-white/10 bg-white/6 p-5">
              <p className="leading-8 text-zinc-300">{pack.oralAnswer}</p>
            </div>
          </Section>
        ) : null}

        {activeTab === "plan" ? (
          <Section title="Study Plan" icon={BookOpen}>
            <ol className="space-y-3">
              {pack.studyPlan.map((step, index) => (
                <motion.li
                  key={`${step.step}-${step.description}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex gap-3 rounded-2xl border border-white/10 bg-white/6 p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-teal-300 text-sm font-black text-zinc-950">
                    {index + 1}
                  </span>
                  <div>
                    <h4 className="font-bold text-white">{step.step}</h4>
                    <p className="mt-1 text-sm leading-6 text-zinc-400">
                      {step.description}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </Section>
        ) : null}

        {activeTab === "answer" ? <AnswerPractice pack={pack} /> : null}

        {activeTab === "agent" ? <AgentSteps steps={pack.agentSteps} /> : null}
      </motion.div>
    </motion.article>
  );
}

interface SectionProps {
  title: string;
  icon: typeof Brain;
  children: ReactNode;
}

function Section({ title, icon: Icon, children }: SectionProps) {
  return (
    <section>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100 ring-1 ring-teal-200/20">
          <Icon size={20} />
        </span>
        <h3 className="text-2xl font-bold text-white">{title}</h3>
      </div>
      {children}
    </section>
  );
}
