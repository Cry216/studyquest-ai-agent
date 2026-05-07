"use client";

import { AlertCircle, Bot, CheckCircle, Zap } from "lucide-react";
import { motion } from "framer-motion";
import type { AgentStep, AgentToolName } from "@/lib/types";

interface AgentStepsProps {
  steps: AgentStep[];
}

const STEP_LABELS: Record<AgentToolName, string> = {
  analyzeTopicTool: "Analyze Topic",
  summarizeTool: "Summarize Key Points",
  explainSimplyTool: "Explain Simply",
  extractKeyTermsTool: "Extract Key Terms",
  generateFlashcardsTool: "Generate Flashcards",
  generateQuizTool: "Generate Quiz",
  generateOralAnswerTool: "Generate Oral Answer",
  buildStudyPlanTool: "Build Study Plan",
  checkQualityTool: "Check Quality",
};

export function AgentSteps({ steps }: AgentStepsProps) {
  return (
    <section>
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100 ring-1 ring-teal-200/20">
          <Bot size={20} />
        </span>
        <div>
          <h3 className="text-2xl font-bold text-white">Agent Execution</h3>
          <p className="mt-1 text-sm text-zinc-400">
            Visible pipeline for the internal study-agent tools.
          </p>
        </div>
      </div>

      <div className="relative">
        <span className="absolute bottom-6 left-5 top-6 w-px bg-gradient-to-b from-teal-300 via-white/20 to-orange-200" />
        <ol className="space-y-4">
        {steps.map((step, index) => {
          const isDone = step.status === "done";
          const isError = step.status === "error";
          const StatusIcon = isDone ? CheckCircle : isError ? AlertCircle : Zap;

          return (
            <motion.li
              key={`${step.tool}-${index}`}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.07 }}
              className="relative flex gap-4 rounded-2xl border border-white/10 bg-white/6 p-4"
            >
              <span
                className={`z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1 ${
                  isDone
                    ? "bg-teal-300 text-zinc-950 ring-teal-100/40"
                    : isError
                      ? "bg-red-400/20 text-red-100 ring-red-200/30"
                      : "bg-orange-300/20 text-orange-100 ring-orange-200/30"
                }`}
              >
                <StatusIcon size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <h4 className="font-bold text-white">
                    {STEP_LABELS[step.tool]}
                  </h4>
                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-black ${
                      isDone
                        ? "bg-teal-300/10 text-teal-100"
                        : isError
                          ? "bg-red-400/10 text-red-100"
                          : "bg-orange-300/10 text-orange-100"
                    }`}
                  >
                    {step.status}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  {step.description}
                </p>
                <p className="mt-2 font-mono text-xs text-zinc-500">
                  {step.tool}
                </p>
              </div>
            </motion.li>
          );
        })}
        </ol>
      </div>
    </section>
  );
}
