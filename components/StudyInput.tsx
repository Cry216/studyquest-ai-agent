"use client";

import { FormEvent, useState } from "react";
import {
  BookOpen,
  Bot,
  GraduationCap,
  Languages,
  Sparkles,
  Zap,
} from "lucide-react";
import { motion } from "framer-motion";
import { CustomSelect } from "@/components/CustomSelect";
import { FileUpload } from "@/components/FileUpload";
import { LoadingState } from "@/components/LoadingState";
import { ProviderBadge } from "@/components/ProviderBadge";
import { StudyPackView } from "@/components/StudyPackView";
import {
  EXPLANATION_LANGUAGES,
  STUDY_LEVELS,
  SUBJECTS,
  type StudyPack,
} from "@/lib/types";

const SAMPLE_TOPIC = "Hardy-Weinberg law in biology";
const SAMPLE_TOPICS = [
  "Hardy-Weinberg law in biology",
  "The causes of World War I",
  "Binary search in computer science",
  "Photosynthesis and cellular respiration",
];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStudyPack(value: unknown): value is StudyPack {
  return (
    isObject(value) &&
    typeof value.topic === "string" &&
    typeof value.subject === "string" &&
    typeof value.level === "string" &&
    typeof value.explanationLanguage === "string" &&
    typeof value.summary === "string" &&
    typeof value.simpleExplanation === "string" &&
    Array.isArray(value.importantTerms) &&
    Array.isArray(value.flashcards) &&
    Array.isArray(value.quiz) &&
    typeof value.oralAnswer === "string" &&
    Array.isArray(value.studyPlan) &&
    Array.isArray(value.agentSteps) &&
    (value.provider === "gemini" || value.provider === "demo") &&
    typeof value.demoMode === "boolean"
  );
}

interface StudyInputProps {
  initialDemoMode: boolean;
}

export function StudyInput({ initialDemoMode }: StudyInputProps) {
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("Biology");
  const [level, setLevel] = useState("Simple");
  const [explanationLanguage, setExplanationLanguage] = useState("English");
  const [studyPack, setStudyPack] = useState<StudyPack | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function generateStudyPack(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const trimmedTopic = topic.trim();

    if (!trimmedTopic) {
      setError("Paste a topic or study text before running the agent.");
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/study-pack", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: trimmedTopic,
          subject,
          level,
          explanationLanguage,
        }),
      });

      const data = (await response.json()) as unknown;

      if (!response.ok) {
        const message =
          isObject(data) && typeof data.error === "string"
            ? data.error
            : "Study pack generation failed.";
        throw new Error(message);
      }

      if (!isStudyPack(data)) {
        throw new Error("The study pack response was incomplete.");
      }

      setStudyPack(data);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong while generating the study pack.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function loadSample() {
    setTopic(SAMPLE_TOPIC);
    setSubject("Biology");
    setLevel("Exam preparation");
    setExplanationLanguage("English");
    setError("");
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[440px_1fr]">
        <motion.form
          onSubmit={generateStudyPack}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="glass-card rounded-2xl p-5"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-bold uppercase text-teal-100">
                <Bot size={16} />
                Agent command center
              </p>
              <h2 className="text-2xl font-bold text-white">
                Generate Study Pack
              </h2>
            </div>
            <ProviderBadge
              provider={initialDemoMode ? "demo" : "gemini"}
              demoMode={initialDemoMode}
            />
          </div>

          <div className="space-y-5">
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-zinc-200">
                <BookOpen size={16} />
                Topic or study text
              </span>
              <textarea
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                placeholder="Paste a syllabus item, lecture notes, textbook excerpt, or any topic you want turned into a complete learning pack."
                className="min-h-48 w-full resize-y rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-500 focus:border-teal-300/50 focus:ring-2 focus:ring-teal-300/20"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {SAMPLE_TOPICS.map((sample) => (
                  <motion.button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setTopic(sample);
                    }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="rounded-full border border-white/10 bg-white/7 px-3 py-1.5 text-xs font-bold text-zinc-200 transition hover:border-teal-300/40 hover:bg-teal-300/10 hover:text-white"
                  >
                    {sample}
                  </motion.button>
                ))}
              </div>
            </label>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <CustomSelect
                label="Subject"
                icon={<GraduationCap size={16} />}
                value={subject}
                onValueChange={setSubject}
                options={SUBJECTS.map((item) => ({ value: item, label: item }))}
              />

              <CustomSelect
                label="Study level"
                icon={<Zap size={16} />}
                value={level}
                onValueChange={setLevel}
                options={STUDY_LEVELS.map((item) => ({
                  value: item,
                  label: item,
                }))}
              />

              <div className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
                <CustomSelect
                  label="Simple explanation language"
                  icon={<Languages size={16} />}
                  value={explanationLanguage}
                  onValueChange={setExplanationLanguage}
                  options={EXPLANATION_LANGUAGES.map((item) => ({
                    value: item,
                    label: item,
                  }))}
                />
              </div>
            </div>

            <FileUpload
              onExtracted={(text) => {
                setTopic(text);
                setError("");
              }}
            />

            {error ? (
              <div className="rounded-2xl border border-red-300/25 bg-red-400/10 px-4 py-3 text-sm font-semibold text-red-100">
                {error}
              </div>
            ) : null}

            <div className="grid gap-3 pt-1 sm:grid-cols-2 lg:grid-cols-1">
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-teal-300 to-orange-200 px-4 py-3 text-sm font-black text-zinc-950 shadow-lg shadow-teal-950/30 transition disabled:from-zinc-500 disabled:to-zinc-600 disabled:text-zinc-300"
              >
                <Sparkles size={18} />
                {isLoading ? "Generating..." : "Generate Study Pack"}
              </motion.button>
              <motion.button
                type="button"
                onClick={loadSample}
                disabled={isLoading}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/8 px-4 py-3 text-sm font-bold text-zinc-100 transition hover:border-teal-300/40 hover:bg-teal-300/10 disabled:text-zinc-500"
              >
                <BookOpen size={18} />
                Load sample
              </motion.button>
            </div>
          </div>
        </motion.form>

        <div className="min-w-0">
          {isLoading ? (
            <LoadingState />
          ) : studyPack ? (
            <StudyPackView pack={studyPack} />
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="glass-card flex min-h-[560px] items-center justify-center rounded-2xl p-8 text-center"
            >
              <div className="max-w-md">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100 ring-1 ring-teal-200/20">
                  <Bot size={30} />
                </span>
                <p className="mt-5 text-sm font-bold uppercase text-teal-100">
                  Awaiting agent run
                </p>
                <h2 className="mt-2 text-3xl font-bold text-white">
                  Your learning pack will appear here
                </h2>
                <p className="mt-3 text-sm leading-6 text-zinc-400">
                  Add a topic, choose the learning context, and the agent
                  pipeline will generate every study asset in one pass.
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </main>
  );
}
