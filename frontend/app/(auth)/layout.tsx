import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen md:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-deep via-indigo to-[#4F46E5] p-14 text-white md:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,.5) 1px, transparent 0)",
            backgroundSize: "26px 26px",
            maskImage: "radial-gradient(circle at 20% 20%, black 0%, transparent 70%)",
          }}
        />
        <Link href="/login" className="relative z-10 flex items-center gap-2.5">
          <div className="relative h-7.5 w-7.5 rounded-lg bg-amber">
            <span className="absolute inset-[7px] rounded-sm bg-indigo-deep" />
          </div>
          <span className="font-display text-[19px] font-bold tracking-tight">TaskFlow</span>
        </Link>

        <div className="relative z-10 mt-12">
          <div className="mb-4 font-mono text-[11px] font-medium uppercase tracking-widest text-indigo-100">
            Project &amp; Team Management
          </div>
          <h1 className="mb-3.5 max-w-md font-display text-[38px] font-semibold leading-tight tracking-tight">
            Every task, owned by someone. Tracked by everyone.
          </h1>
          <p className="max-w-sm text-[15px] leading-relaxed text-indigo-100">
            Role-based workspaces for admins, project managers, and teams — so the right person
            sees exactly what they need.
          </p>
        </div>

        <div className="relative z-10 font-mono text-[11px] text-indigo-200">
          SECURE · JWT AUTH · ROLE-SCOPED ACCESS
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-8 sm:p-10">
        <div className="w-full max-w-[392px]">
          <Link href="/login" className="mb-8 flex items-center gap-2 md:hidden">
            <div className="relative h-6.5 w-6.5 rounded-lg bg-indigo">
              <span className="absolute inset-[6px] rounded-sm bg-amber" />
            </div>
            <span className="font-display text-[18px] font-bold">TaskFlow</span>
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
