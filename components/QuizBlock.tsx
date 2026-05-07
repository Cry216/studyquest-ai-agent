"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle, ClipboardCheck } from "lucide-react";
import { motion } from "framer-motion";
import type { CheckedAnswer, QuizQuestion } from "@/lib/types";

interface QuizBlockProps {
  questions: QuizQuestion[];
  onScore?: (score: number, total: number) => void;
}

function evaluateQuizAnswer(
  question: QuizQuestion,
  selectedAnswer: string,
): CheckedAnswer {
  const finalAnswer = selectedAnswer || "No answer selected";

  return {
    question: question.question,
    selectedAnswer: finalAnswer,
    correctAnswer: question.correctAnswer,
    isCorrect: finalAnswer === question.correctAnswer,
    explanation: question.explanation,
  };
}

export function QuizBlock({ questions, onScore }: QuizBlockProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>(
    {},
  );
  const [isChecked, setIsChecked] = useState(false);

  const checkedAnswers = useMemo(
    () =>
      questions.map((question, index) =>
        evaluateQuizAnswer(question, selectedAnswers[index] ?? ""),
      ),
    [questions, selectedAnswers],
  );

  const score = checkedAnswers.filter((answer) => answer.isCorrect).length;
  const missedIndexes = checkedAnswers
    .map((answer, index) => (answer.isCorrect ? null : index + 1))
    .filter((index): index is number => index !== null);
  const answeredCount = Object.keys(selectedAnswers).length;

  const recommendation =
    missedIndexes.length === 0
      ? "Strong result. Repeat the flashcards once, then rehearse the oral answer."
      : `Repeat the ideas behind question${missedIndexes.length === 1 ? "" : "s"} ${missedIndexes.join(", ")}.`;

  return (
    <section>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-300/15 text-teal-100 ring-1 ring-teal-200/20">
              <ClipboardCheck size={20} />
            </span>
            <h3 className="text-2xl font-bold text-white">Quiz Generator</h3>
          </div>
          <p className="mt-2 text-sm text-zinc-400">
            {answeredCount} of {questions.length} answered
          </p>
        </div>

        <motion.button
          type="button"
          onClick={() => {
            setIsChecked(true);
            onScore?.(score, questions.length);
          }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-300 px-4 py-2 text-sm font-black text-zinc-950"
        >
          <ClipboardCheck size={16} />
          Check answers
        </motion.button>
      </div>

      {isChecked ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 rounded-2xl border border-teal-300/25 bg-teal-300/10 p-4"
        >
          <p className="text-lg font-black text-teal-50">
            Score: {score}/{questions.length}
          </p>
          <p className="mt-1 text-sm leading-6 text-teal-100">
            {recommendation}
          </p>
        </motion.div>
      ) : null}

      <div className="space-y-4">
        {questions.map((question, questionIndex) => {
          const checkedAnswer = checkedAnswers[questionIndex];

          return (
            <motion.div
              key={`${question.question}-${questionIndex}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: questionIndex * 0.05 }}
              className="rounded-2xl border border-white/10 bg-white/6 p-4"
            >
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-sm font-black text-white">
                  {questionIndex + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-6 text-white">
                    {question.question}
                  </p>

                  <div className="mt-3 space-y-2">
                    {question.options.map((option) => {
                      const isSelected = selectedAnswers[questionIndex] === option;
                      const isCorrectOption = question.correctAnswer === option;
                      const resultClass =
                        isChecked && isCorrectOption
                          ? "border-teal-300/50 bg-teal-300/10 text-teal-50"
                          : isChecked && isSelected && !isCorrectOption
                            ? "border-red-300/45 bg-red-400/10 text-red-100"
                            : isSelected
                              ? "border-orange-200/50 bg-orange-300/10 text-orange-50"
                              : "border-white/10 bg-black/20 text-zinc-300";

                      return (
                        <label
                          key={option}
                          className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-3 py-3 text-sm leading-6 transition ${resultClass}`}
                        >
                          <input
                            type="radio"
                            name={`question-${questionIndex}`}
                            value={option}
                            checked={isSelected}
                            onChange={() => {
                              setSelectedAnswers((current) => ({
                                ...current,
                                [questionIndex]: option,
                              }));
                              setIsChecked(false);
                            }}
                            className="mt-1 accent-teal-300"
                          />
                          <span>{option}</span>
                        </label>
                      );
                    })}
                  </div>

                  {isChecked ? (
                    <div
                      className={`mt-3 rounded-2xl border p-3 text-sm leading-6 ${
                        checkedAnswer.isCorrect
                          ? "border-teal-300/30 bg-teal-300/10 text-teal-100"
                          : "border-red-300/30 bg-red-400/10 text-red-100"
                      }`}
                    >
                      <p className="flex items-center gap-2 font-black">
                        {checkedAnswer.isCorrect ? (
                          <CheckCircle size={16} />
                        ) : (
                          <AlertCircle size={16} />
                        )}
                        {checkedAnswer.isCorrect ? "Correct" : "Incorrect"}
                      </p>
                      <p className="mt-1">
                        Correct answer: {question.correctAnswer}
                      </p>
                      <p className="mt-1">{question.explanation}</p>
                    </div>
                  ) : null}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
