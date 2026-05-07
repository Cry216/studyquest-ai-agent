"use client";

import { jsPDF } from "jspdf";
import type { ExportData, StudyPack } from "@/lib/types";

function createBaseFileName(topic: string): string {
  return (
    topic
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "study-pack"
  );
}

export function studyPackToText(pack: StudyPack): string {
  const terms = pack.importantTerms
    .map((term) => `- ${term.term}: ${term.definition}`)
    .join("\n");
  const flashcards = pack.flashcards
    .map((card, index) => `${index + 1}. ${card.front}\n   ${card.back}`)
    .join("\n");
  const quiz = pack.quiz
    .map(
      (question, index) =>
        `${index + 1}. ${question.question}\nOptions: ${question.options.join(" | ")}\nCorrect answer: ${question.correctAnswer}\nExplanation: ${question.explanation}`,
    )
    .join("\n\n");
  const plan = pack.studyPlan
    .map((step, index) => `${index + 1}. ${step.step}: ${step.description}`)
    .join("\n");

  return [
    "StudyQuest AI Agent",
    `Generated: ${new Date().toLocaleString()}`,
    `Topic: ${pack.topic}`,
    `Subject: ${pack.subject}`,
    `Level: ${pack.level}`,
    "",
    "SUMMARY",
    pack.summary,
    "",
    `SIMPLE EXPLANATION (${pack.explanationLanguage})`,
    pack.simpleExplanation,
    "",
    "IMPORTANT TERMS",
    terms,
    "",
    "FLASHCARDS",
    flashcards,
    "",
    "QUIZ",
    quiz,
    "",
    "ORAL ANSWER",
    pack.oralAnswer,
    "",
    "STUDY PLAN",
    plan,
  ].join("\n");
}

export function downloadTextExport(pack: StudyPack): ExportData {
  const fileName = `${createBaseFileName(pack.topic)}.txt`;
  const blob = new Blob([studyPackToText(pack)], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);

  return {
    fileName,
    format: "txt",
  };
}

function addWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
): number {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  let cursorY = y;

  for (const line of lines) {
    if (cursorY > 276) {
      doc.addPage();
      cursorY = 20;
    }

    doc.text(line, x, cursorY);
    cursorY += 6;
  }

  return cursorY;
}

function addSection(
  doc: jsPDF,
  title: string,
  body: string,
  y: number,
): number {
  let cursorY = y;

  if (cursorY > 260) {
    doc.addPage();
    cursorY = 20;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(title, 16, cursorY);
  cursorY += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  cursorY = addWrappedText(doc, body, 16, cursorY, 178) + 6;

  return cursorY;
}

export function exportStudyPackPdf(pack: StudyPack): ExportData {
  const fileName = `${createBaseFileName(pack.topic)}.pdf`;
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  doc.setProperties({
    title: `StudyQuest AI Agent - ${pack.topic}`,
    subject: pack.subject,
    creator: "StudyQuest AI Agent",
  });

  doc.setFillColor(8, 10, 15);
  doc.rect(0, 0, 210, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("StudyQuest AI Agent", 16, 17);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Generated: ${new Date().toLocaleString()}`, 16, 24);

  doc.setTextColor(20, 20, 20);
  doc.setFontSize(11);
  let cursorY = 42;
  cursorY = addSection(
    doc,
    "Study Pack",
    `Topic: ${pack.topic}\nSubject: ${pack.subject}\nLevel: ${pack.level}`,
    cursorY,
  );
  cursorY = addSection(doc, "Summary", pack.summary, cursorY);
  cursorY = addSection(
    doc,
    `Simple Explanation (${pack.explanationLanguage})`,
    pack.simpleExplanation,
    cursorY,
  );
  cursorY = addSection(
    doc,
    "Important Terms",
    pack.importantTerms
      .map((term) => `- ${term.term}: ${term.definition}`)
      .join("\n"),
    cursorY,
  );
  cursorY = addSection(
    doc,
    "Flashcards",
    pack.flashcards
      .map((card, index) => `${index + 1}. ${card.front}\n   ${card.back}`)
      .join("\n"),
    cursorY,
  );
  cursorY = addSection(
    doc,
    "Quiz",
    pack.quiz
      .map(
        (question, index) =>
          `${index + 1}. ${question.question}\nCorrect answer: ${question.correctAnswer}\n${question.explanation}`,
      )
      .join("\n\n"),
    cursorY,
  );
  cursorY = addSection(doc, "Oral Answer", pack.oralAnswer, cursorY);
  addSection(
    doc,
    "Study Plan",
    pack.studyPlan
      .map((step, index) => `${index + 1}. ${step.step}: ${step.description}`)
      .join("\n"),
    cursorY,
  );

  doc.save(fileName);

  return {
    fileName,
    format: "pdf",
  };
}
