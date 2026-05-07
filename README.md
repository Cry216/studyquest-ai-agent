# StudyQuest AI Agent

StudyQuest AI Agent is a Gemini-powered AI learning SaaS prototype. It turns any topic, pasted notes, text file, PDF placeholder, or textbook image into a complete learning pack with summaries, flashcards, quizzes, answer practice, progress tracking, and exportable study materials.

> AI study agent that turns any topic into a complete learning pack.

## Screenshots

Add SaaS-style screenshots after running the app:

- `screenshots/home-dashboard.png`
- `screenshots/custom-dropdowns.png`
- `screenshots/upload-extraction.png`
- `screenshots/generated-study-pack.png`
- `screenshots/answer-practice.png`
- `screenshots/progress-dashboard.png`
- `screenshots/exported-pdf.png`

## Why I Built It

Students need more than a chatbot response. A serious study product should understand input, organize it, explain it, test recall, evaluate answers, preserve progress, and export clean materials for review. StudyQuest packages that workflow into a polished dark SaaS interface that is useful for personal study and strong enough for a portfolio or university application.

## Key Features

- Premium dark SaaS dashboard with glassmorphism cards and Framer Motion transitions
- Custom Radix UI dropdowns for subject, level, and explanation language
- Gemini-powered study-pack generation through server route handlers
- Demo fallback mode when `GEMINI_API_KEY` is missing
- PDF, image, and text input area with drag-and-drop upload UI
- Gemini vision extraction for images when a server-side key is configured
- Safe PDF placeholder pipeline for MVP scope
- Multilingual simple explanation mode in English or Russian
- Full learning pack: summary, simple explanation, terms, flashcards, quiz, oral answer, answer practice, study plan, and agent execution
- Multiple-choice quiz with score, explanations, recommendations, and local quiz-attempt tracking
- Answer Practice mode that evaluates clarity, completeness, correctness, missing points, and improvements
- Saved sessions in localStorage with open and delete controls
- Progress dashboard with session count, quiz count, average score, best subject, subject distribution, flashcards generated, exports, and recent activity
- Structured PDF export with TXT fallback
- Copy buttons for summary, oral answer, and improved answer

## AI Agent Workflow

The app is intentionally not a simple chatbot. The UI shows a visible agent execution pipeline:

1. `analyzeTopicTool`
2. `summarizeTool`
3. `explainSimplyTool`
4. `extractKeyTermsTool`
5. `generateFlashcardsTool`
6. `generateQuizTool`
7. `generateOralAnswerTool`
8. `buildStudyPlanTool`
9. `checkQualityTool`

Gemini can return the pack in one API call, but the response includes `agentSteps`, so the product still presents the result as an AI agent running internal study tools.

## Gemini Integration

All AI calls happen on the server. `GEMINI_API_KEY` is never exposed to the frontend.

- Study pack generation: `app/api/study-pack/route.ts`
- Answer checking: `app/api/check-answer/route.ts`
- File extraction: `app/api/extract-content/route.ts`
- Gemini provider: `lib/ai/geminiProvider.ts`
- Provider switch: `lib/ai/provider.ts`
- Runtime validation: `lib/ai/jsonValidator.ts`
- Demo fallback: `lib/ai/demoProvider.ts`
- Upload extraction helpers: `lib/fileExtraction.ts`

The default model is:

```bash
gemini-2.5-flash
```

Override it with `GEMINI_MODEL`.

## PDF And Image Input

The upload area accepts:

- `.txt`
- `.pdf`
- `.png`
- `.jpg`
- `.jpeg`
- `.webp`

Text files are extracted locally. Images are sent to the server-side Gemini extraction route when `GEMINI_API_KEY` exists. Without a key, the app returns a clear demo extraction message. PDF extraction is intentionally safe for the MVP: it returns a placeholder explaining that full PDF parsing can be added later, without crashing the app.

## Answer Feedback System

Answer Practice lets the student compare their own typed answer against the generated oral answer. Gemini returns strict JSON with:

- score from 0 to 100
- clarity
- completeness
- correctness
- missing points
- improvement advice
- improved answer

If Gemini fails or no API key is configured, demo feedback still works with a lightweight rule-based evaluator.

## Progress Dashboard

The `/sessions` page acts like a local SaaS analytics dashboard. It uses localStorage only and tracks:

- total study sessions
- total quizzes completed
- average quiz score
- best subject
- most studied subject
- recent activity
- flashcards generated
- study packs exported
- subject distribution

Quiz scores are recorded when the user checks answers. Export counts are recorded when the user exports a PDF or TXT file.

## Export

StudyQuest can export a clean, structured PDF with:

- project title
- generated date
- topic, subject, and level
- summary
- simple explanation
- important terms
- flashcards
- quiz questions with correct answers
- oral answer
- study plan

If PDF generation fails in the browser, the app falls back to a downloadable TXT export.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Server Route Handlers
- Gemini API via `@google/genai`
- Radix UI Select
- Framer Motion
- lucide-react
- jsPDF
- localStorage

## Architecture

```text
app/
  api/study-pack/route.ts       Study-pack route handler
  api/check-answer/route.ts     Answer evaluation route handler
  api/extract-content/route.ts  Text/image/PDF extraction route handler
  page.tsx                      SaaS landing/dashboard home
  sessions/page.tsx             Saved sessions and progress dashboard
  about/page.tsx                Project explanation

components/
  Hero.tsx                      Landing/dashboard hero
  StudyInput.tsx                Agent input, upload, custom selects
  CustomSelect.tsx              Radix UI glass dropdown
  FileUpload.tsx                Drag-and-drop file upload
  StudyPackView.tsx             Result dashboard
  QuizBlock.tsx                 Quiz scoring and attempt tracking
  Flashcards.tsx                Flip cards
  AnswerPractice.tsx            Student answer feedback
  AgentSteps.tsx                Execution timeline
  ProgressDashboard.tsx         Local analytics dashboard
  SavedSessions.tsx             Saved sessions list and preview
  ProviderBadge.tsx             Gemini/demo badge
  ExportButton.tsx              PDF and TXT export controls
  CopyButton.tsx                Clipboard action
  LoadingState.tsx              Animated loading skeleton

lib/
  ai/geminiProvider.ts          Gemini generation and answer checking
  ai/demoProvider.ts            Fallback generator and feedback
  ai/jsonValidator.ts           Runtime response validation
  ai/provider.ts                Provider selection
  exportPdf.ts                  Structured PDF/TXT export
  fileExtraction.ts             Upload extraction logic
  progress.ts                   Progress metric calculation
  storage.ts                    localStorage sessions, quiz attempts, exports
  types.ts                      Shared strict TypeScript types
```

## How To Run Locally

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

On Windows PowerShell, if npm script execution is blocked, use:

```bash
npm.cmd run dev
```

Open:

```bash
http://localhost:3000
```

Run lint:

```bash
npm run lint
```

Build:

```bash
npm run build
```

## Environment Variables

Copy `.env.example` to `.env.local`:

```bash
GEMINI_API_KEY=
AI_PROVIDER=gemini
GEMINI_MODEL=gemini-2.5-flash
```

`AI_PROVIDER` is included for clarity. Gemini is the only real AI provider in this MVP.

## How To Get A Gemini API Key

1. Go to Google AI Studio: `https://aistudio.google.com/app/apikey`
2. Create an API key.
3. Add it to `.env.local` as `GEMINI_API_KEY`.
4. Restart the dev server.

## Demo Mode

If `GEMINI_API_KEY` is missing, the app still runs. The server returns rule-based demo responses with:

```json
{
  "provider": "demo",
  "demoMode": true
}
```

The UI shows a demo badge only when demo fallback mode is active.

## Portfolio Pitch

StudyQuest AI Agent is a Gemini-powered AI learning SaaS prototype. It demonstrates agent-style workflow design, multimodal input, structured generation, answer evaluation, progress tracking, and exportable study materials.

## Future Improvements

- Full PDF parsing with page selection
- OCR confidence scoring for textbook images
- Voice answer practice
- Spaced repetition scheduler
- User accounts
- Cloud progress dashboard
- Teacher mode
- Multi-language support beyond English and Russian
