import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-gray-50">
        <svg viewBox="0 0 24 24" className="h-7 w-7 text-slate" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
      </div>
      <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-light">
        Error 404
      </div>
      <h1 className="mb-3 font-display text-[26px] font-semibold tracking-tight">Page not found</h1>
      <p className="mb-7 max-w-sm text-sm leading-relaxed text-slate">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <Link
        href="/dashboard"
        className="rounded-lg bg-indigo px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-deep"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
