import { Bot, Sparkles, Zap } from "lucide-react";
import type { StudyPackProvider } from "@/lib/types";

interface ProviderBadgeProps {
  provider: StudyPackProvider;
  demoMode: boolean;
}

export function ProviderBadge({ provider, demoMode }: ProviderBadgeProps) {
  if (demoMode || provider === "demo") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-xs font-bold text-amber-100">
        <Zap size={14} />
        Demo mode
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-teal-300/25 bg-teal-300/10 px-3 py-1 text-xs font-bold text-teal-100">
      <Sparkles size={14} />
      Powered by Gemini
    </span>
  );
}

export function AgentBadge() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-bold text-zinc-100">
      <Bot size={14} />
      Agent workflow
    </span>
  );
}
