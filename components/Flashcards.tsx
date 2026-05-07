"use client";

import { useState } from "react";
import { BookOpen, Layers } from "lucide-react";
import { motion } from "framer-motion";
import type { Flashcard } from "@/lib/types";

interface FlashcardsProps {
  flashcards: Flashcard[];
}

export function Flashcards({ flashcards }: FlashcardsProps) {
  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());

  function toggleCard(index: number) {
    setFlippedCards((current) => {
      const next = new Set(current);

      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }

      return next;
    });
  }

  return (
    <section>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100 ring-1 ring-teal-200/20">
          <Layers size={20} />
        </span>
        <h3 className="text-2xl font-bold text-white">Flashcards</h3>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {flashcards.map((flashcard, index) => {
          const isFlipped = flippedCards.has(index);

          return (
            <motion.button
              key={`${flashcard.front}-${index}`}
              type="button"
              onClick={() => toggleCard(index)}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              transition={{ delay: index * 0.04 }}
              className="min-h-44 rounded-2xl border border-white/10 bg-white/6 p-4 text-left transition hover:border-teal-300/40"
            >
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.45 }}
                className="flex h-full min-h-36 flex-col justify-between"
                style={{ transformStyle: "preserve-3d" }}
              >
                <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs font-bold text-zinc-200">
                  <BookOpen size={14} />
                  {isFlipped ? "Back" : "Front"}
                </span>
                <p
                  className="text-base font-bold leading-7 text-white"
                  style={{
                    transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                  }}
                >
                  {isFlipped ? flashcard.back : flashcard.front}
                </p>
              </motion.div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
