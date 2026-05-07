import type { Metadata } from "next";
import Link from "next/link";
import { Bot, History, Info } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudyQuest AI Agent",
  description:
    "AI study agent that turns any topic into a complete learning pack.",
};

const navItems = [
  { href: "/", label: "Study", icon: Bot },
  { href: "/sessions", label: "Sessions", icon: History },
  { href: "/about", label: "About", icon: Info },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <header className="sticky top-0 z-50 border-b border-white/10 bg-black/35 backdrop-blur-xl">
          <nav className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <Link href="/" className="flex items-center gap-3 text-xl font-bold text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-400/15 text-teal-200 ring-1 ring-teal-300/25">
                <Bot size={20} />
              </span>
              <span>StudyQuest AI Agent</span>
            </Link>
            <div className="flex flex-wrap gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-zinc-200 transition hover:border-teal-300/40 hover:bg-teal-300/10 hover:text-white"
                >
                  <item.icon size={16} />
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
