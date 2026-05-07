export const SUBJECTS = [
  "Biology",
  "History",
  "Geography",
  "English",
  "Computer Science",
  "Math",
  "Other",
] as const;

export const STUDY_LEVELS = [
  "Simple",
  "College student",
  "Exam preparation",
] as const;

export const EXPLANATION_LANGUAGES = ["English", "Russian"] as const;

export type Subject = (typeof SUBJECTS)[number];
export type StudyLevel = (typeof STUDY_LEVELS)[number];
export type ExplanationLanguage = (typeof EXPLANATION_LANGUAGES)[number];

export type StudyPackProvider = "gemini" | "demo";
export type AgentStepStatus = "done" | "warning" | "error";

export type AgentToolName =
  | "analyzeTopicTool"
  | "summarizeTool"
  | "explainSimplyTool"
  | "extractKeyTermsTool"
  | "generateQuizTool"
  | "generateFlashcardsTool"
  | "generateOralAnswerTool"
  | "buildStudyPlanTool"
  | "checkQualityTool";

export interface ImportantTerm {
  term: string;
  definition: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface StudyPlanStep {
  step: string;
  description: string;
}

export interface AgentStep {
  tool: AgentToolName;
  status: AgentStepStatus;
  description: string;
}

export interface StudyPack {
  topic: string;
  subject: string;
  level: string;
  explanationLanguage: string;
  summary: string;
  simpleExplanation: string;
  importantTerms: ImportantTerm[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  oralAnswer: string;
  studyPlan: StudyPlanStep[];
  agentSteps: AgentStep[];
  provider: StudyPackProvider;
  demoMode: boolean;
}

export interface StudyPackRequest {
  topic: string;
  subject: string;
  level: string;
  explanationLanguage?: string;
}

export interface SavedStudySession extends StudyPack {
  id: string;
  createdAt: string;
}

export interface QuizAttempt {
  id: string;
  sessionId?: string;
  topic: string;
  subject: string;
  score: number;
  total: number;
  percentage: number;
  createdAt: string;
}

export interface CheckedAnswer {
  question: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

export interface AnswerCheckRequest {
  topic: string;
  subject: string;
  level: string;
  idealAnswer: string;
  studentAnswer: string;
}

export interface AnswerFeedback {
  score: number;
  clarity: string;
  completeness: string;
  correctness: string;
  missingPoints: string[];
  improvementAdvice: string;
  improvedAnswer: string;
  provider: StudyPackProvider;
  demoMode: boolean;
}

export interface ExtractContentResponse {
  text: string;
  fileName: string;
  mimeType: string;
  provider: StudyPackProvider;
  demoMode: boolean;
  message: string;
}

export interface ExportRecord {
  id: string;
  sessionId?: string;
  topic: string;
  subject: string;
  format: "pdf" | "txt";
  createdAt: string;
}

export interface SubjectProgress {
  subject: string;
  sessions: number;
  quizzes: number;
  averageScore: number | null;
  flashcards: number;
}

export interface ProgressStats {
  totalSessions: number;
  totalQuizzes: number;
  averageQuizScore: number | null;
  bestSubject: string | null;
  mostStudiedSubject: string | null;
  recentActivity: string | null;
  flashcardsGenerated: number;
  studyPacksExported: number;
  subjectDistribution: SubjectProgress[];
}

export interface ExportData {
  fileName: string;
  format: "pdf" | "txt";
}
