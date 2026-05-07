import {
  Bot,
  Brain,
  CheckCircle,
  GraduationCap,
  Layers,
  Sparkles,
  Zap,
} from "lucide-react";

const workflowSteps = [
  "analyzeTopicTool",
  "summarizeTool",
  "explainSimplyTool",
  "extractKeyTermsTool",
  "generateFlashcardsTool",
  "generateQuizTool",
  "generateOralAnswerTool",
  "buildStudyPlanTool",
  "checkQualityTool",
];

const futureImprovements = [
  "Full PDF parsing",
  "OCR confidence scoring",
  "Voice answer practice",
  "Spaced repetition",
  "User accounts",
  "Cloud progress dashboard",
  "Teacher mode",
  "Multi-language support",
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="glass-card rounded-2xl p-6">
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-300/25 bg-teal-300/10 px-3 py-1 text-xs font-bold text-teal-100">
            <Sparkles size={14} />
            Gemini integration
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-bold text-zinc-100">
            <Bot size={14} />
            AI agent workflow
          </span>
        </div>
        <h1 className="mt-6 text-5xl font-black text-white">
          StudyQuest AI Agent
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-zinc-300">
          StudyQuest AI Agent is a SaaS-style portfolio project that turns raw
          study topics into structured learning packs. It uses Gemini on the
          server when a key is available and switches to demo mode when it is
          not, so the product remains easy to run locally.
        </p>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          {
            title: "What It Does",
            text: "Generates summaries, explanations, terms, flashcards, quizzes, oral scripts, study plans, answer feedback, and exports from one input.",
            icon: Brain,
          },
          {
            title: "Why It Is Agentic",
            text: "The UI exposes the internal pipeline as a sequence of named tools instead of hiding everything behind a chatbot.",
            icon: Bot,
          },
          {
            title: "Portfolio Value",
            text: "Shows typed API design, Gemini fallback logic, multimodal intake, local analytics, and polished product UI in a compact MVP.",
            icon: GraduationCap,
          },
        ].map((card) => (
          <article key={card.title} className="glass-card rounded-2xl p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100">
              <card.icon />
            </span>
            <h2 className="mt-4 text-xl font-bold text-white">{card.title}</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-400">{card.text}</p>
          </article>
        ))}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.85fr]">
        <div className="glass-card rounded-2xl p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100">
              <Layers />
            </span>
            <h2 className="text-2xl font-bold text-white">Agent Pipeline</h2>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2">
            {workflowSteps.map((step, index) => (
              <li
                key={step}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/6 p-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-teal-300 text-sm font-black text-zinc-950">
                  {index + 1}
                </span>
                <span className="font-mono text-xs text-zinc-300">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-300/15 text-orange-100">
              <Zap />
            </span>
            <h2 className="text-2xl font-bold text-white">Future Improvements</h2>
          </div>
          <ul className="space-y-3">
            {futureImprovements.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/6 p-3 text-sm font-semibold text-zinc-300"
              >
                <CheckCircle size={16} className="text-teal-100" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
