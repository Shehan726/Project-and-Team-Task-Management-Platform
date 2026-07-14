import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-200 bg-red-50">
        <svg viewBox="0 0 24 24" className="h-7 w-7 text-red-600" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" />
          <path d="M15 9l-6 6M9 9l6 6" />
        </svg>
      </div>
      <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-light">
        Error 403
      </div>
      <h1 className="mb-3 font-display text-[26px] font-semibold tracking-tight">Access denied</h1>
      <p className="mb-7 max-w-sm text-sm leading-relaxed text-slate">
        You don&apos;t have permission to view this page. If you think this is a mistake, contact
        your workspace administrator.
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
