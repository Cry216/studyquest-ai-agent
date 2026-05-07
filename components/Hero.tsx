"use client";

import {
  BookOpen,
  Bot,
  Brain,
  ClipboardCheck,
  Download,
  FileText,
  GraduationCap,
  Layers,
  Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";
import { AgentBadge, ProviderBadge } from "@/components/ProviderBadge";

const features = [
  {
    title: "AI Summary",
    description: "Compressed key ideas for fast review.",
    icon: Brain,
  },
  {
    title: "Flashcards",
    description: "Recall prompts from the same learning pack.",
    icon: Layers,
  },
  {
    title: "Quiz Generator",
    description: "Multiple-choice checks with explanations.",
    icon: ClipboardCheck,
  },
  {
    title: "Oral Answer",
    description: "A polished script for speaking practice.",
    icon: GraduationCap,
  },
  {
    title: "Study Plan",
    description: "A focused next-session plan.",
    icon: BookOpen,
  },
  {
    title: "Agent Steps",
    description: "A visible execution pipeline.",
    icon: Bot,
  },
  {
    title: "Upload",
    description: "Textbook and notes intake.",
    icon: FileText,
  },
  {
    title: "Export",
    description: "Printable or text output.",
    icon: Download,
  },
];

interface HeroProps {
  demoMode: boolean;
}

export function Hero({ demoMode }: HeroProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end"
      >
        <div>
          <div className="flex flex-wrap gap-2">
            <ProviderBadge provider={demoMode ? "demo" : "gemini"} demoMode={demoMode} />
            <AgentBadge />
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200/20 bg-orange-300/10 px-3 py-1 text-xs font-bold text-orange-100">
              <Sparkles size={14} />
              Portfolio-ready AI project
            </span>
          </div>
          <h1 className="mt-6 max-w-4xl text-5xl font-black leading-tight text-white sm:text-6xl lg:text-7xl">
            StudyQuest <span className="text-gradient">AI Agent</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-300">
            Turn any topic into a structured study pack with summaries,
            flashcards, quizzes, oral answers, and a study plan.
          </p>
          <p className="mt-3 text-sm font-semibold text-teal-100">
            AI study agent that turns any topic into a complete learning pack.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.12, duration: 0.5 }}
          className="glass-card rounded-2xl p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase text-teal-100">
                Agent pipeline
              </p>
              <h2 className="mt-1 text-2xl font-bold text-white">
                One prompt, nine tools
              </h2>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100">
              <Bot />
            </span>
          </div>
          <div className="mt-5 grid gap-2">
            {["Analyze", "Summarize", "Explain", "Quiz", "Plan"].map(
              (step, index) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + index * 0.08 }}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/6 px-4 py-3"
                >
                  <span className="text-sm font-semibold text-zinc-200">
                    {step}
                  </span>
                  <span className="h-2 w-16 rounded-full bg-gradient-to-r from-teal-300 to-orange-200" />
                </motion.div>
              ),
            )}
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.06,
              delayChildren: 0.24,
            },
          },
        }}
        className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {features.map((feature) => (
          <motion.div
            key={feature.title}
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0 },
            }}
            whileHover={{ y: -4 }}
            className="glass-panel rounded-2xl p-4"
          >
            <feature.icon className="text-teal-100" size={22} />
            <h3 className="mt-3 text-sm font-bold text-white">
              {feature.title}
            </h3>
            <p className="mt-1 text-xs leading-5 text-zinc-400">
              {feature.description}
            </p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
