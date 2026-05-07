"use client";

import { motion } from "framer-motion";
import { Bot, Sparkles } from "lucide-react";

const loadingRows = [
  "Analyzing source material",
  "Running study-agent tools",
  "Building quiz and flashcards",
  "Checking pack quality",
];

export function LoadingState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-6"
    >
      <div className="flex items-center gap-4">
        <motion.div
          animate={{ scale: [1, 1.08, 1], rotate: [0, 2, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100 ring-1 ring-teal-200/25"
        >
          <Bot size={26} />
        </motion.div>
        <div>
          <p className="flex items-center gap-2 text-sm font-bold uppercase text-teal-100">
            <Sparkles size={16} />
            Agent is generating
          </p>
          <h2 className="mt-1 text-2xl font-bold text-white">
            Building your learning pack
          </h2>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {loadingRows.map((row, index) => (
          <motion.div
            key={row}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              delay: index * 0.18,
              ease: "easeInOut",
            }}
            className="rounded-2xl border border-white/10 bg-white/5 p-4"
          >
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 rounded-full bg-teal-300" />
              <span className="text-sm font-semibold text-zinc-200">{row}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
