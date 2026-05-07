import { Hero } from "@/components/Hero";
import { StudyInput } from "@/components/StudyInput";

export default function HomePage() {
  const demoMode = !process.env.GEMINI_API_KEY;

  return (
    <>
      <Hero demoMode={demoMode} />
      <StudyInput initialDemoMode={demoMode} />
    </>
  );
}
