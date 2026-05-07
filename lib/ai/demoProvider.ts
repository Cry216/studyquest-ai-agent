import type {
  AgentStep,
  AnswerFeedback,
  StudyPack,
  StudyPackRequest,
} from "@/lib/types";

export const DEFAULT_AGENT_STEPS: AgentStep[] = [
  {
    tool: "analyzeTopicTool",
    status: "done",
    description: "Parsed the topic, subject, and study level into a learning brief.",
  },
  {
    tool: "summarizeTool",
    status: "done",
    description: "Condensed the material into the most important takeaways.",
  },
  {
    tool: "explainSimplyTool",
    status: "done",
    description: "Converted the topic into a clear beginner-friendly explanation.",
  },
  {
    tool: "extractKeyTermsTool",
    status: "done",
    description: "Identified the vocabulary students should be able to define.",
  },
  {
    tool: "generateFlashcardsTool",
    status: "done",
    description: "Turned core ideas into active-recall flashcards.",
  },
  {
    tool: "generateQuizTool",
    status: "done",
    description: "Created multiple-choice questions with answer explanations.",
  },
  {
    tool: "generateOralAnswerTool",
    status: "done",
    description: "Drafted a spoken answer script for recitation practice.",
  },
  {
    tool: "buildStudyPlanTool",
    status: "done",
    description: "Built a focused review plan for the next study session.",
  },
  {
    tool: "checkQualityTool",
    status: "warning",
    description: "Demo fallback checked the pack for completeness without using Gemini.",
  },
];

function copyAgentSteps(): AgentStep[] {
  return DEFAULT_AGENT_STEPS.map((step) => ({ ...step }));
}

function cleanTopic(topic: string): string {
  const compact = topic.trim().replace(/\s+/g, " ");
  return compact.length > 0 ? compact : "Untitled topic";
}

function shortTopic(topic: string): string {
  const compact = cleanTopic(topic);
  return compact.length > 92 ? `${compact.slice(0, 89)}...` : compact;
}

function levelGuidance(level: string): string {
  if (level === "Simple") {
    return "The explanation should use plain language, one concrete example, and the core idea before details.";
  }

  if (level === "Exam preparation") {
    return "The review should emphasize definitions, common traps, active recall, and test-ready phrasing.";
  }

  return "The review should connect the concept to mechanisms, context, and precise vocabulary.";
}

function localizedSimpleExplanation(
  englishText: string,
  russianText: string,
  language: string | undefined,
): string {
  if (language !== "Russian") {
    return englishText;
  }

  if (englishText.startsWith("Hardy-Weinberg")) {
    return "Закон Харди-Вайнберга помогает проверить, изменяется ли популяция эволюционно. Если популяция большая, скрещивание случайное, нет мутаций, миграции и естественного отбора, частоты аллелей должны оставаться стабильными. p и q обозначают частоты аллелей, а p^2, 2pq и q^2 показывают ожидаемые частоты генотипов.";
  }

  const topic = englishText.split(" can be understood")[0] || "эту тему";

  if (russianText.includes("Тему")) {
    return russianText;
  }

  return `Тему "${topic}" удобно понять через три вопроса: что это такое, почему это важно и как распознать это на реальном примере. Сначала сформулируй главную идею простыми словами, затем добавь ключевые термины и один понятный пример.`;
}

function isHardyWeinberg(topic: string): boolean {
  const normalized = topic.toLowerCase();
  return normalized.includes("hardy") || normalized.includes("weinberg");
}

function basePackFields(request: StudyPackRequest) {
  return {
    topic: cleanTopic(request.topic),
    subject: request.subject,
    level: request.level,
    explanationLanguage: request.explanationLanguage ?? "English",
    provider: "demo" as const,
    demoMode: true,
    agentSteps: copyAgentSteps(),
  };
}

function hardyWeinbergPack(request: StudyPackRequest): StudyPack {
  const topic = cleanTopic(request.topic);
  const levelNote = levelGuidance(request.level);

  return {
    ...basePackFields({ ...request, topic }),
    summary:
      "The Hardy-Weinberg law describes a population where allele and genotype frequencies stay stable across generations when no evolutionary forces are acting. The core equation is p^2 + 2pq + q^2 = 1. If observed data differs from expected values, the population may be affected by mutation, migration, genetic drift, non-random mating, or natural selection.",
    simpleExplanation: localizedSimpleExplanation(
      `Hardy-Weinberg is a baseline model for asking whether a population is evolving. If a population is large, mates randomly, has no mutation, no migration, and no natural selection, allele frequencies should remain stable. p and q represent allele frequencies, while p^2, 2pq, and q^2 represent expected genotype frequencies. ${levelNote}`,
      "Закон Харди-Вайнберга помогает проверить, изменяется ли популяция эволюционно. Если популяция большая, скрещивание случайное, нет мутаций, миграции и естественного отбора, частоты аллелей должны оставаться стабильными. p и q обозначают частоты аллелей, а p^2, 2pq и q^2 показывают ожидаемые частоты генотипов.",
      request.explanationLanguage,
    ),
    importantTerms: [
      {
        term: "Allele frequency",
        definition:
          "How common a version of a gene is in a population, usually represented by p or q.",
      },
      {
        term: "Genotype frequency",
        definition:
          "How common a genetic combination is, such as homozygous dominant, heterozygous, or homozygous recessive.",
      },
      {
        term: "Hardy-Weinberg equilibrium",
        definition:
          "A state where allele and genotype frequencies remain constant because evolutionary forces are not changing the population.",
      },
      {
        term: "p^2 + 2pq + q^2 = 1",
        definition:
          "The formula for expected genotype frequencies in a two-allele population.",
      },
      {
        term: "Evolutionary force",
        definition:
          "A factor such as selection, mutation, migration, drift, or non-random mating that changes allele frequencies.",
      },
    ],
    flashcards: [
      {
        front: "What does Hardy-Weinberg equilibrium describe?",
        back: "A population where allele and genotype frequencies remain stable across generations.",
      },
      {
        front: "What do p and q represent?",
        back: "The frequencies of two alleles in a population.",
      },
      {
        front: "What does 2pq represent?",
        back: "The expected frequency of heterozygous individuals.",
      },
      {
        front: "Name one condition required for Hardy-Weinberg equilibrium.",
        back: "Large population, random mating, no mutation, no migration, or no natural selection.",
      },
      {
        front: "What can a deviation from Hardy-Weinberg expectations suggest?",
        back: "That an evolutionary force may be changing the population.",
      },
    ],
    quiz: [
      {
        question: "What is the main use of the Hardy-Weinberg law?",
        options: [
          "To predict expected allele and genotype frequencies in a non-evolving population",
          "To explain how fossils are dated",
          "To measure protein synthesis speed",
          "To classify organisms into kingdoms",
        ],
        correctAnswer:
          "To predict expected allele and genotype frequencies in a non-evolving population",
        explanation:
          "The law gives a baseline expectation for populations not affected by evolutionary forces.",
      },
      {
        question: "In p^2 + 2pq + q^2 = 1, what does 2pq represent?",
        options: [
          "The frequency of heterozygous individuals",
          "The mutation rate",
          "The population size",
          "The frequency of only dominant alleles",
        ],
        correctAnswer: "The frequency of heterozygous individuals",
        explanation:
          "2pq is the expected proportion of individuals with one copy of each allele.",
      },
      {
        question: "Which condition supports Hardy-Weinberg equilibrium?",
        options: [
          "Random mating",
          "Strong natural selection",
          "Frequent migration",
          "High mutation rate",
        ],
        correctAnswer: "Random mating",
        explanation:
          "Random mating is one required assumption. Selection, migration, and mutation can shift allele frequencies.",
      },
      {
        question: "What does q usually represent?",
        options: [
          "The frequency of one allele",
          "The number of generations",
          "The number of chromosomes",
          "Every genotype combined",
        ],
        correctAnswer: "The frequency of one allele",
        explanation:
          "p and q represent allele frequencies, and for a two-allele gene they add to 1.",
      },
      {
        question: "What might it mean if observed genotype frequencies differ from expected values?",
        options: [
          "The population may be evolving",
          "The equation has no purpose",
          "All individuals have identical genes",
          "The population has no alleles",
        ],
        correctAnswer: "The population may be evolving",
        explanation:
          "A mismatch can show that at least one Hardy-Weinberg assumption is not being met.",
      },
    ],
    oralAnswer:
      "The Hardy-Weinberg law is a model for predicting allele and genotype frequencies in a population that is not evolving. It assumes a large population, random mating, no mutation, no migration, and no natural selection. The equation is p squared plus 2pq plus q squared equals 1. p and q are allele frequencies, while p squared, 2pq, and q squared are genotype frequencies. Scientists use the model as a baseline, and if real data does not match it, that can suggest an evolutionary force is acting.",
    studyPlan: [
      {
        step: "Decode the model",
        description:
          "Write p, q, p^2, 2pq, and q^2 with a one-line meaning for each.",
      },
      {
        step: "Memorize assumptions",
        description:
          "Recall the five equilibrium conditions without looking at notes.",
      },
      {
        step: "Practice calculation",
        description:
          "Solve one genotype-frequency problem and check each equation step.",
      },
      {
        step: "Quiz review",
        description:
          "Answer the quiz and reread explanations for missed questions.",
      },
      {
        step: "Oral rehearsal",
        description:
          "Say the oral answer out loud, then shorten it to a 30-second version.",
      },
    ],
  };
}

function genericPack(request: StudyPackRequest): StudyPack {
  const topic = cleanTopic(request.topic);
  const displayTopic = shortTopic(topic);
  const levelNote = levelGuidance(request.level);

  return {
    ...basePackFields({ ...request, topic }),
    summary:
      `${displayTopic} is best studied by identifying the central idea, the key vocabulary, and a few examples that prove you can apply the concept. Start with the main definition, then connect it to causes, effects, evidence, formulas, or steps depending on the subject.`,
    simpleExplanation: localizedSimpleExplanation(
      `${displayTopic} can be understood by asking three questions: what is it, why does it matter, and how would I recognize it in a real example? ${levelNote}`,
      `Тему "${displayTopic}" удобно понять через три вопроса: что это такое, почему это важно и как распознать это на реальном примере. Сначала сформулируй главную идею простыми словами, затем добавь ключевые термины и один понятный пример.`,
      request.explanationLanguage,
    ),
    importantTerms: [
      {
        term: "Central idea",
        definition:
          `The main point of ${displayTopic}; every supporting detail should connect back to this.`,
      },
      {
        term: "Key evidence",
        definition:
          "Facts, examples, dates, formulas, or observations that support the main idea.",
      },
      {
        term: "Cause and effect",
        definition:
          "The relationship between what makes something happen and what changes because of it.",
      },
      {
        term: "Common misconception",
        definition:
          "A tempting but incorrect explanation that often appears in quizzes or exams.",
      },
      {
        term: "Application",
        definition:
          "A situation where you can use the concept instead of only defining it.",
      },
    ],
    flashcards: [
      {
        front: `What is the central idea of ${displayTopic}?`,
        back: "State the main definition or claim in one clear sentence.",
      },
      {
        front: "What details should you memorize first?",
        back: "Key terms, one example, and any formula, date, rule, or process that anchors the topic.",
      },
      {
        front: "How can you test real understanding?",
        back: "Explain the topic without notes and apply it to a new example.",
      },
      {
        front: "What should you do with confusing vocabulary?",
        back: "Rewrite each term in your own words and connect it to a concrete example.",
      },
      {
        front: "What is a strong final review move?",
        back: "Take a short quiz, correct mistakes, and say the explanation out loud.",
      },
    ],
    quiz: [
      {
        question: `What is the best first step when studying ${displayTopic}?`,
        options: [
          "Identify the central idea",
          "Memorize random details first",
          "Skip definitions",
          "Only reread silently",
        ],
        correctAnswer: "Identify the central idea",
        explanation:
          "The central idea gives every term, example, and detail a clear place to attach.",
      },
      {
        question: "Which action shows active recall?",
        options: [
          "Explaining the concept without looking at notes",
          "Highlighting every sentence",
          "Reading only the title",
          "Leaving the topic for later",
        ],
        correctAnswer: "Explaining the concept without looking at notes",
        explanation:
          "Active recall strengthens memory by forcing your brain to retrieve the idea.",
      },
      {
        question: "Why are examples useful?",
        options: [
          "They show how the idea works in context",
          "They replace all definitions",
          "They make every answer automatically correct",
          "They remove the need to practice",
        ],
        correctAnswer: "They show how the idea works in context",
        explanation:
          "Examples move you from memorizing words to using the concept.",
      },
      {
        question: "What should you repeat after missed quiz questions?",
        options: [
          "The ideas behind the missed questions",
          "Only the questions you got correct",
          "Nothing, because one attempt is enough",
          "Unrelated topics",
        ],
        correctAnswer: "The ideas behind the missed questions",
        explanation:
          "Mistakes point directly to the parts that need another study pass.",
      },
      {
        question: "What makes an oral answer stronger?",
        options: [
          "A clear definition, key points, and one example",
          "Speaking as fast as possible",
          "Avoiding all subject terms",
          "Using only one-word answers",
        ],
        correctAnswer: "A clear definition, key points, and one example",
        explanation:
          "A strong oral answer sounds organized and proves you understand the topic.",
      },
    ],
    oralAnswer:
      `${displayTopic} is a topic I can explain by starting with the central idea and then adding the most important details. First, I would define the concept clearly. Then I would mention the key terms and explain how they connect. A strong answer should include one example, because examples show that I can apply the idea instead of only memorizing it. For a test, I would focus on the definition, the common mistake, and a practice question.`,
    studyPlan: [
      {
        step: "Frame",
        description:
          "Write a one-sentence definition and underline the words that matter most.",
      },
      {
        step: "Organize",
        description:
          "Turn the summary into three bullets: meaning, key terms, and example.",
      },
      {
        step: "Recall",
        description:
          "Use the flashcards without notes and mark the slowest cards.",
      },
      {
        step: "Practice",
        description:
          "Take the quiz and review every explanation for incorrect answers.",
      },
      {
        step: "Speak",
        description:
          "Practice the oral script once, then give a shorter version from memory.",
      },
    ],
  };
}

export function generateDemoStudyPack(request: StudyPackRequest): StudyPack {
  if (isHardyWeinberg(request.topic)) {
    return hardyWeinbergPack(request);
  }

  return genericPack(request);
}

export function evaluateAnswerDemo(
  studentAnswer: string,
  idealAnswer: string,
): AnswerFeedback {
  const normalizedAnswer = studentAnswer.toLowerCase();
  const idealKeywords = Array.from(
    new Set(
      idealAnswer
        .toLowerCase()
        .replace(/[^a-zа-я0-9\s-]/gi, " ")
        .split(/\s+/)
        .filter((word) => word.length > 6),
    ),
  ).slice(0, 12);
  const unicodeKeywords = Array.from(
    new Set(
      idealAnswer
        .toLowerCase()
        .replace(/[^\p{L}0-9\s-]/gu, " ")
        .split(/\s+/)
        .filter((word) => word.length > 6),
    ),
  ).slice(0, 12);
  const keywordPool = unicodeKeywords.length > 0 ? unicodeKeywords : idealKeywords;
  const matchedTerms = keywordPool.filter((term) => normalizedAnswer.includes(term));
  const coverage = keywordPool.length
    ? matchedTerms.length / keywordPool.length
    : 0.45;
  const lengthScore =
    studentAnswer.trim().split(/\s+/).length >= 35
      ? 25
      : studentAnswer.trim().split(/\s+/).length >= 18
        ? 15
        : 8;
  const score = Math.min(100, Math.max(35, Math.round(coverage * 70 + lengthScore)));

  return {
    score,
    clarity:
      "Your answer is understandable, but it will feel stronger if it starts with a clear definition and follows a tighter order.",
    completeness:
      matchedTerms.length > 0
        ? "Your answer includes some relevant ideas from the ideal answer."
        : "Your answer needs more of the core ideas from the ideal answer.",
    correctness:
      "Demo mode checks structure and keyword coverage. Gemini mode gives a deeper correctness review.",
    missingPoints:
      matchedTerms.length >= keywordPool.length
        ? ["Add one concrete example and a final takeaway."]
        : keywordPool
            .filter((term) => !matchedTerms.includes(term))
            .slice(0, 4)
            .map((term) => `Mention the idea connected to "${term}".`),
    improvementAdvice:
      "Rewrite your answer using this structure: definition, two key points, one example, and a final sentence that answers why the topic matters.",
    improvedAnswer:
      idealAnswer.length > 30
        ? idealAnswer
        : "A stronger answer should define the topic, explain the key mechanism, include important terms, and finish with one example.",
    provider: "demo",
    demoMode: true,
  };
}
