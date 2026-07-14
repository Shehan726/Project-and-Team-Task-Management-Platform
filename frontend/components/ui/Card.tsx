import { cn } from "@/lib/utils";

export function Card({
  children,
  className,
  title,
  description,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  description?: string;
}) {
  return (
    <div className={cn("rounded-card border border-line bg-white p-6", className)}>
      {title && <h3 className="mb-1 font-display text-[15px] font-semibold">{title}</h3>}
      {description && <p className="mb-5 text-xs text-slate">{description}</p>}
      {children}
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3">
      <span className="font-bold leading-none text-red-600">!</span>
      <p className="text-xs leading-relaxed text-red-800">{message}</p>
    </div>
  );
}

export function InfoNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-indigo-100 bg-indigo-soft px-3.5 py-3">
      <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 flex-shrink-0 text-indigo-deep" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8h.01M11 12h1v5h1" />
      </svg>
      <p className="text-xs leading-relaxed text-indigo-deep">{children}</p>
    </div>
  );
}
