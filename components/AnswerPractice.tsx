"use client";

import { useState, type ReactNode } from "react";
import { AlertCircle, Bot, CheckCircle, ClipboardCheck, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { CopyButton } from "@/components/CopyButton";
import { ProviderBadge } from "@/components/ProviderBadge";
import type { AnswerFeedback, StudyPack } from "@/lib/types";

interface AnswerPracticeProps {
  pack: StudyPack;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFeedback(value: unknown): value is AnswerFeedback {
  return (
    isObject(value) &&
    typeof value.score === "number" &&
    typeof value.clarity === "string" &&
    typeof value.completeness === "string" &&
    typeof value.correctness === "string" &&
    Array.isArray(value.missingPoints) &&
    typeof value.improvementAdvice === "string" &&
    typeof value.improvedAnswer === "string" &&
    (value.provider === "gemini" || value.provider === "demo") &&
    typeof value.demoMode === "boolean"
  );
}

export function AnswerPractice({ pack }: AnswerPracticeProps) {
  const [studentAnswer, setStudentAnswer] = useState("");
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  async function checkAnswer() {
    const trimmedAnswer = studentAnswer.trim();

    if (!trimmedAnswer) {
      setError("Type your answer before running the evaluator.");
      return;
    }

    setError("");
    setCopyMessage("");
    setIsChecking(true);

    try {
      const response = await fetch("/api/check-answer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: pack.topic,
          subject: pack.subject,
          level: pack.level,
          idealAnswer: pack.oralAnswer,
          studentAnswer: trimmedAnswer,
        }),
      });

      const data = (await response.json()) as unknown;

      if (!response.ok) {
        const message =
          isObject(data) && typeof data.error === "string"
            ? data.error
            : "Answer feedback failed.";
        throw new Error(message);
      }

      if (!isFeedback(data)) {
        throw new Error("The answer feedback response was incomplete.");
      }

      setFeedback(data);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong while checking your answer.",
      );
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <section>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100 ring-1 ring-teal-200/20">
          <ClipboardCheck size={20} />
        </span>
        <div>
          <h3 className="text-2xl font-bold text-white">Answer Practice</h3>
          <p className="mt-1 text-sm text-zinc-400">
            Compare your own response against the generated oral answer.
          </p>
        </div>
      </div>

      <div className="mb-4 rounded-2xl border border-white/10 bg-white/6 p-4">
        <p className="mb-2 flex items-center gap-2 text-sm font-black text-teal-100">
          <Sparkles size={16} />
          Ideal answer
        </p>
        <p className="text-sm leading-6 text-zinc-300">{pack.oralAnswer}</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
          <textarea
            value={studentAnswer}
            onChange={(event) => setStudentAnswer(event.target.value)}
            placeholder="Write your answer as if you were responding in class or during an exam. Include the definition, key terms, and one example."
            className="min-h-52 w-full resize-y rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-zinc-500 focus:border-teal-300/50 focus:ring-2 focus:ring-teal-300/20"
          />
          {error ? (
            <p className="mt-3 rounded-2xl border border-red-300/25 bg-red-400/10 px-4 py-3 text-sm font-semibold text-red-100">
              {error}
            </p>
          ) : null}
          <motion.button
            type="button"
            onClick={checkAnswer}
            disabled={isChecking}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-teal-300 px-4 py-3 text-sm font-black text-zinc-950 disabled:bg-zinc-600 disabled:text-zinc-300"
          >
            <Bot size={17} />
            {isChecking ? "Checking..." : "Check my answer"}
          </motion.button>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
          {isChecking ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((item) => (
                <motion.div
                  key={item}
                  animate={{ opacity: [0.35, 0.9, 0.35] }}
                  transition={{
                    duration: 1.3,
                    repeat: Infinity,
                    delay: item * 0.12,
                  }}
                  className="h-12 rounded-2xl bg-white/10"
                />
              ))}
            </div>
          ) : feedback ? (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <ProviderBadge provider={feedback.provider} demoMode={feedback.demoMode} />
                <span className="rounded-full bg-teal-300 px-3 py-1 text-xs font-black text-zinc-950">
                  Score {feedback.score}/100
                </span>
              </div>

              <div className="grid gap-3">
                <FeedbackCard
                  title="Clarity"
                  icon={<CheckCircle size={16} />}
                  text={feedback.clarity}
                  tone="good"
                />
                <FeedbackCard
                  title="Completeness"
                  icon={<ClipboardCheck size={16} />}
                  text={feedback.completeness}
                  tone="neutral"
                />
                <FeedbackCard
                  title="Correctness"
                  icon={<CheckCircle size={16} />}
                  text={feedback.correctness}
                  tone="good"
                />
                <div className="rounded-2xl border border-orange-200/20 bg-orange-300/10 p-3">
                  <p className="mb-2 flex items-center gap-2 text-sm font-black text-orange-100">
                    <AlertCircle size={16} />
                    Missing points
                  </p>
                  <ul className="space-y-2 text-sm leading-6 text-zinc-300">
                    {feedback.missingPoints.map((point) => (
                      <li key={point}>- {point}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="mt-4 rounded-2xl border border-teal-300/20 bg-teal-300/10 p-3 text-sm font-semibold leading-6 text-teal-100">
                {feedback.improvementAdvice}
              </p>

              <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-black text-white">Improved answer</p>
                  <CopyButton
                    label="Copy improved"
                    text={feedback.improvedAnswer}
                    onCopied={setCopyMessage}
                  />
                </div>
                <p className="text-sm leading-6 text-zinc-300">
                  {feedback.improvedAnswer}
                </p>
                {copyMessage ? (
                  <p className="mt-2 text-xs font-semibold text-teal-100">
                    {copyMessage}
                  </p>
                ) : null}
              </div>
            </motion.div>
          ) : (
            <div className="flex min-h-64 items-center justify-center text-center">
              <div>
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100">
                  <ClipboardCheck />
                </span>
                <p className="mt-4 text-sm font-semibold text-zinc-400">
                  Feedback cards will appear here after evaluation.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function FeedbackCard({
  title,
  icon,
  text,
  tone,
}: {
  title: string;
  icon: ReactNode;
  text: string;
  tone: "good" | "neutral";
}) {
  return (
    <div
      className={`rounded-2xl border p-3 ${
        tone === "good"
          ? "border-teal-300/20 bg-teal-300/10"
          : "border-white/10 bg-black/20"
      }`}
    >
      <p className="mb-1 flex items-center gap-2 text-sm font-black text-white">
        {icon}
        {title}
      </p>
      <p className="text-sm leading-6 text-zinc-300">{text}</p>
    </div>
  );
}
