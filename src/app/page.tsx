import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      <header className="border-b border-zinc-800 px-6 py-4 flex justify-between items-center">
        <span className="font-semibold text-lg tracking-tight">VANTAGE</span>
        <nav className="flex gap-6">
          <Link href="/login" className="text-zinc-400 hover:text-white transition-colors">
            Log in
          </Link>
          <Link
            href="/register"
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Get started
          </Link>
        </nav>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-24">
        <div className="space-y-8">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
            Real work. Verified proof.
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl">
            Replace resumes and unpaid internships with paid, scoped work and verified outcomes.
            Students earn experience. Companies discover talent.
          </p>
          <div className="flex gap-4 pt-4">
            <Link
              href="/register?role=student"
              className="bg-white text-zinc-950 px-6 py-3 rounded-lg font-semibold hover:bg-zinc-200 transition-colors"
            >
              I&apos;m a student
            </Link>
            <Link
              href="/register?role=company"
              className="border border-zinc-600 text-zinc-100 px-6 py-3 rounded-lg font-semibold hover:border-zinc-500 hover:bg-zinc-900 transition-colors"
            >
              I&apos;m a company
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
