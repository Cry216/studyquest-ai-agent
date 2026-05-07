"use client";

import { useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { motion } from "framer-motion";

interface CopyButtonProps {
  label: string;
  text: string;
  onCopied?: (message: string) => void;
}

export function CopyButton({ label, text, onCopied }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopied?.(`${label} copied`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      onCopied?.("Copy failed");
    }
  }

  return (
    <motion.button
      type="button"
      onClick={copyText}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/8 px-4 py-2 text-sm font-bold text-zinc-100 transition hover:border-teal-300/40 hover:bg-teal-300/10"
    >
      <ClipboardCheck size={16} />
      {copied ? "Copied" : label}
    </motion.button>
  );
}
