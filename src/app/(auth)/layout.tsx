import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 grid-lines opacity-30 mask-fade-b" />
      <div className="pointer-events-none absolute -left-40 top-1/3 -z-10 h-[500px] w-[500px] rounded-full bg-brand/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-[500px] w-[500px] rounded-full bg-magenta/25 blur-3xl" />
      <div className="pointer-events-none absolute right-1/3 top-1/4 -z-10 h-[300px] w-[300px] rounded-full bg-aurora/15 blur-3xl" />

      <header className="px-4 pt-6">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand via-violet to-magenta shadow-glow">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="text-sm font-bold tracking-tight">LifeOS</span>
        </Link>
      </header>

      <main className="grid min-h-[calc(100vh-80px)] place-items-center px-4 py-10">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
