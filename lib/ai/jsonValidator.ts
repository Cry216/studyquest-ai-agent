import type {
  AgentStep,
  AgentStepStatus,
  AgentToolName,
  Flashcard,
  ImportantTerm,
  QuizQuestion,
  StudyPack,
  StudyPackProvider,
  StudyPlanStep,
  AnswerFeedback,
} from "@/lib/types";

export const AGENT_TOOL_NAMES: AgentToolName[] = [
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

export const AGENT_STEP_STATUSES: AgentStepStatus[] = [
  "done",
  "warning",
  "error",
];

export const studyPackJsonSchema = {
  type: "object",
  properties: {
    topic: { type: "string" },
    subject: { type: "string" },
    level: { type: "string" },
    explanationLanguage: { type: "string" },
    summary: { type: "string" },
    simpleExplanation: { type: "string" },
    importantTerms: {
      type: "array",
      items: {
        type: "object",
        properties: {
          term: { type: "string" },
          definition: { type: "string" },
        },
        required: ["term", "definition"],
      },
    },
    flashcards: {
      type: "array",
      items: {
        type: "object",
        properties: {
          front: { type: "string" },
          back: { type: "string" },
        },
        required: ["front", "back"],
      },
    },
    quiz: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          options: {
            type: "array",
            items: { type: "string" },
          },
          correctAnswer: { type: "string" },
          explanation: { type: "string" },
        },
        required: ["question", "options", "correctAnswer", "explanation"],
      },
    },
    oralAnswer: { type: "string" },
    studyPlan: {
      type: "array",
      items: {
        type: "object",
        properties: {
          step: { type: "string" },
          description: { type: "string" },
        },
        required: ["step", "description"],
      },
    },
    agentSteps: {
      type: "array",
      items: {
        type: "object",
        properties: {
          tool: {
            type: "string",
            enum: AGENT_TOOL_NAMES,
          },
          status: {
            type: "string",
            enum: AGENT_STEP_STATUSES,
          },
          description: { type: "string" },
        },
        required: ["tool", "status", "description"],
      },
    },
    provider: {
      type: "string",
      enum: ["gemini", "demo"],
    },
    demoMode: { type: "boolean" },
  },
  required: [
    "topic",
    "subject",
    "level",
    "explanationLanguage",
    "summary",
    "simpleExplanation",
    "importantTerms",
    "flashcards",
    "quiz",
    "oralAnswer",
    "studyPlan",
    "agentSteps",
    "provider",
    "demoMode",
  ],
  propertyOrdering: [
    "topic",
    "subject",
    "level",
    "explanationLanguage",
    "summary",
    "simpleExplanation",
    "importantTerms",
    "flashcards",
    "quiz",
    "oralAnswer",
    "studyPlan",
    "agentSteps",
    "provider",
    "demoMode",
  ],
} as const;

export const answerEvaluationJsonSchema = {
  type: "object",
  properties: {
    score: { type: "number" },
    clarity: { type: "string" },
    completeness: { type: "string" },
    correctness: { type: "string" },
    missingPoints: {
      type: "array",
      items: { type: "string" },
    },
    improvementAdvice: { type: "string" },
    improvedAnswer: { type: "string" },
    provider: {
      type: "string",
      enum: ["gemini", "demo"],
    },
    demoMode: { type: "boolean" },
  },
  required: [
    "score",
    "clarity",
    "completeness",
    "correctness",
    "missingPoints",
    "improvementAdvice",
    "improvedAnswer",
    "provider",
    "demoMode",
  ],
  propertyOrdering: [
    "score",
    "clarity",
    "completeness",
    "correctness",
    "missingPoints",
    "improvementAdvice",
    "improvedAnswer",
    "provider",
    "demoMode",
  ],
} as const;

type ObjectRecord = Record<string, unknown>;

function isObject(value: unknown): value is ObjectRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isAgentToolName(value: unknown): value is AgentToolName {
  return (
    typeof value === "string" &&
    AGENT_TOOL_NAMES.includes(value as AgentToolName)
  );
}

function isAgentStepStatus(value: unknown): value is AgentStepStatus {
  return (
    typeof value === "string" &&
    AGENT_STEP_STATUSES.includes(value as AgentStepStatus)
  );
}

function isProvider(value: unknown): value is StudyPackProvider {
  return value === "gemini" || value === "demo";
}

function clampScore(score: number): number {
  if (!Number.isFinite(score)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

function parseStringList(value: unknown): string[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const strings = value.filter(isNonEmptyString).map((item) => item.trim());
  return strings.length > 0 ? strings : null;
}

function parseImportantTerms(value: unknown): ImportantTerm[] | null {
  if (!Array.isArray(value) || value.length < 3) {
    return null;
  }

  const terms = value.map((item) => {
    if (!isObject(item) || !isNonEmptyString(item.term) || !isNonEmptyString(item.definition)) {
      return null;
    }

    return {
      term: item.term.trim(),
      definition: item.definition.trim(),
    };
  });

  return terms.some((term) => term === null) ? null : (terms as ImportantTerm[]);
}

function parseFlashcards(value: unknown): Flashcard[] | null {
  if (!Array.isArray(value) || value.length < 3) {
    return null;
  }

  const flashcards = value.map((item) => {
    if (!isObject(item) || !isNonEmptyString(item.front) || !isNonEmptyString(item.back)) {
      return null;
    }

    return {
      front: item.front.trim(),
      back: item.back.trim(),
    };
  });

  return flashcards.some((card) => card === null)
    ? null
    : (flashcards as Flashcard[]);
}

function parseQuiz(value: unknown): QuizQuestion[] | null {
  if (!Array.isArray(value) || value.length < 3) {
    return null;
  }

  const quiz = value.map((item) => {
    if (
      !isObject(item) ||
      !isNonEmptyString(item.question) ||
      !Array.isArray(item.options) ||
      item.options.length < 2 ||
      !item.options.every(isNonEmptyString) ||
      !isNonEmptyString(item.correctAnswer) ||
      !isNonEmptyString(item.explanation)
    ) {
      return null;
    }

    const options = item.options.map((option) => option.trim());
    const correctAnswer = item.correctAnswer.trim();

    if (!options.includes(correctAnswer)) {
      return null;
    }

    return {
      question: item.question.trim(),
      options,
      correctAnswer,
      explanation: item.explanation.trim(),
    };
  });

  return quiz.some((question) => question === null)
    ? null
    : (quiz as QuizQuestion[]);
}

function parseStudyPlan(value: unknown): StudyPlanStep[] | null {
  if (!Array.isArray(value) || value.length < 3) {
    return null;
  }

  const plan = value.map((item) => {
    if (!isObject(item) || !isNonEmptyString(item.step) || !isNonEmptyString(item.description)) {
      return null;
    }

    return {
      step: item.step.trim(),
      description: item.description.trim(),
    };
  });

  return plan.some((step) => step === null) ? null : (plan as StudyPlanStep[]);
}

function parseAgentSteps(value: unknown): AgentStep[] | null {
  if (!Array.isArray(value) || value.length === 0) {
    return null;
  }

  const steps = value.map((item) => {
    if (
      !isObject(item) ||
      !isAgentToolName(item.tool) ||
      !isAgentStepStatus(item.status) ||
      !isNonEmptyString(item.description)
    ) {
      return null;
    }

    return {
      tool: item.tool,
      status: item.status,
      description: item.description.trim(),
    };
  });

  return steps.some((step) => step === null) ? null : (steps as AgentStep[]);
}

function normalizeAgentSteps(steps: AgentStep[]): AgentStep[] {
  const existingByTool = new Map(steps.map((step) => [step.tool, step]));

  return AGENT_TOOL_NAMES.map((tool) => {
    const existing = existingByTool.get(tool);

    if (existing) {
      return existing;
    }

    return {
      tool,
      status: "warning" as const,
      description: "This pipeline step was inferred by StudyQuest after validation.",
    };
  });
}

export function validateStudyPack(
  value: unknown,
  expectedProvider?: StudyPackProvider,
): StudyPack | null {
  if (!isObject(value)) {
    return null;
  }

  if (
    !isNonEmptyString(value.topic) ||
    !isNonEmptyString(value.subject) ||
    !isNonEmptyString(value.level) ||
    !isNonEmptyString(value.explanationLanguage) ||
    !isNonEmptyString(value.summary) ||
    !isNonEmptyString(value.simpleExplanation) ||
    !isNonEmptyString(value.oralAnswer) ||
    !isProvider(value.provider) ||
    typeof value.demoMode !== "boolean"
  ) {
    return null;
  }

  if (expectedProvider && value.provider !== expectedProvider) {
    return null;
  }

  const importantTerms = parseImportantTerms(value.importantTerms);
  const flashcards = parseFlashcards(value.flashcards);
  const quiz = parseQuiz(value.quiz);
  const studyPlan = parseStudyPlan(value.studyPlan);
  const agentSteps = parseAgentSteps(value.agentSteps);

  if (!importantTerms || !flashcards || !quiz || !studyPlan || !agentSteps) {
    return null;
  }

  return {
    topic: value.topic.trim(),
    subject: value.subject.trim(),
    level: value.level.trim(),
    explanationLanguage: value.explanationLanguage.trim(),
    summary: value.summary.trim(),
    simpleExplanation: value.simpleExplanation.trim(),
    importantTerms,
    flashcards,
    quiz,
    oralAnswer: value.oralAnswer.trim(),
    studyPlan,
    agentSteps: normalizeAgentSteps(agentSteps),
    provider: value.provider,
    demoMode: value.demoMode,
  };
}

export function validateAnswerEvaluation(
  value: unknown,
  expectedProvider?: StudyPackProvider,
): AnswerFeedback | null {
  if (
    !isObject(value) ||
    typeof value.score !== "number" ||
    !isNonEmptyString(value.clarity) ||
    !isNonEmptyString(value.completeness) ||
    !isNonEmptyString(value.correctness) ||
    !isNonEmptyString(value.improvementAdvice) ||
    !isNonEmptyString(value.improvedAnswer) ||
    !isProvider(value.provider) ||
    typeof value.demoMode !== "boolean"
  ) {
    return null;
  }

  if (expectedProvider && value.provider !== expectedProvider) {
    return null;
  }

  const missingPoints = parseStringList(value.missingPoints);

  if (!missingPoints) {
    return null;
  }

  return {
    score: clampScore(value.score),
    clarity: value.clarity.trim(),
    completeness: value.completeness.trim(),
    correctness: value.correctness.trim(),
    missingPoints,
    improvementAdvice: value.improvementAdvice.trim(),
    improvedAnswer: value.improvedAnswer.trim(),
    provider: value.provider,
    demoMode: value.demoMode,
  };
}
