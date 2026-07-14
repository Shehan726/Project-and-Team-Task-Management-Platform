export function Topbar({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3.5">
      <div>
        <h1 className="mb-0.5 font-display text-[23px] font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="text-[13px] text-slate">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function SearchBox({
  placeholder,
  value,
  onChange,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex min-w-[200px] max-w-[300px] flex-1 items-center gap-2 rounded-lg border border-line bg-white px-3 py-2.5">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 flex-shrink-0 text-slate-light" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
      </svg>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border-none bg-transparent text-[13px] outline-none placeholder:text-gray-400"
      />
    </div>
  );
}
