// "use client";

// import { useEffect, useState } from "react";
// import Link from "next/link";
// import { useAuth } from "@/hooks/useAuth";
// import { listProjects } from "@/lib/api/projects";
// import { listUsers } from "@/lib/api/users";
// import type { Project, User } from "@/types";
// import { Topbar } from "@/components/layout/Topbar";
// import { Card } from "@/components/ui/Card";
// import { Chip } from "@/components/ui/Chip";
// import { projectStatusClasses, PROJECT_STATUS_LABELS } from "@/lib/utils";

// function Kpi({ label, value, delta, tone = "flat" }: { label: string; value: string | number; delta?: string; tone?: "up" | "warn" | "flat" }) {
//   const toneClass = tone === "up" ? "text-green-600" : tone === "warn" ? "text-red-600" : "text-slate";
//   return (
//     <div className="rounded-card border border-line bg-white p-4.5">
//       <div className="mb-2.5 font-mono text-[10.5px] uppercase tracking-wide text-slate-light">{label}</div>
//       <div className="font-display text-[26px] font-bold tracking-tight">{value}</div>
//       {delta && <div className={`mt-1 text-[11.5px] font-semibold ${toneClass}`}>{delta}</div>}
//     </div>
//   );
// }

// export default function DashboardPage() {
//   const { user, accessToken } = useAuth();
//   const [projects, setProjects] = useState<Project[]>([]);
//   const [userCount, setUserCount] = useState<number | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     if (!user) return;
//     (async () => {
//       try {
//         const projRes = await listProjects({ limit: 6 }, accessToken);
//         setProjects(projRes.data);
//         if (user.role === "admin") {
//           const userRes = await listUsers({ limit: 1 }, accessToken);
//           setUserCount(userRes.pagination.total);
//         }
//       } catch {
//         // fail quietly on dashboard — this is a summary view
//       } finally {
//         setLoading(false);
//       }
//     })();
//   }, [user, accessToken]);

//   if (!user) return null;

//   const totalTasks = projects.reduce((sum, p) => sum + p._count.tasks, 0);

//   return (
//     <div>
//       <Topbar
//         title={`Welcome back, ${user.name.split(" ")[0]}`}
//         subtitle={
//           user.role === "admin"
//             ? "Here's what's happening across the system today."
//             : user.role === "project_manager"
//             ? "Here's how your projects are tracking today."
//             : "Here's what's on your plate today."
//         }
//       />

//       <div className="mb-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
//         {user.role === "admin" && (
//           <>
//             <Kpi label="Total users" value={userCount ?? "—"} tone="up" delta="Active accounts" />
//             <Kpi label="Total projects" value={projects.length} />
//             <Kpi label="Total tasks" value={totalTasks} tone="up" />
//             <Kpi label="Projects active" value={projects.filter((p) => p.status === "active").length} />
//           </>
//         )}
//         {user.role === "project_manager" && (
//           <>
//             <Kpi label="My projects" value={projects.length} />
//             <Kpi label="Total tasks" value={totalTasks} />
//             <Kpi label="Active" value={projects.filter((p) => p.status === "active").length} tone="up" />
//             <Kpi label="On hold" value={projects.filter((p) => p.status === "on_hold").length} tone="warn" />
//           </>
//         )}
//         {user.role === "team_member" && (
//           <>
//             <Kpi label="My projects" value={projects.length} />
//             <Kpi label="Total tasks in scope" value={totalTasks} />
//             <Kpi label="Active projects" value={projects.filter((p) => p.status === "active").length} tone="up" />
//             <Kpi label="Completed" value={projects.filter((p) => p.status === "completed").length} />
//           </>
//         )}
//       </div>

//       <Card title={user.role === "admin" ? "All projects" : "My projects"}>
//         {loading ? (
//           <p className="py-6 text-center text-xs text-slate-light">Loading...</p>
//         ) : projects.length === 0 ? (
//           <p className="py-6 text-center text-xs text-slate-light">No projects yet.</p>
//         ) : (
//           <div className="divide-y divide-line">
//             {projects.map((p) => (
//               <Link
//                 key={p.id}
//                 href={`/projects/${p.id}`}
//                 className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0"
//               >
//                 <div className="min-w-0 flex-1">
//                   <b className="mb-1.5 block truncate text-[13.5px] font-semibold">{p.name}</b>
//                   <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
//                     <div
//                       className="h-full rounded-full bg-indigo"
//                       style={{ width: `${p.progress ?? 0}%` }}
//                     />
//                   </div>
//                 </div>
//                 <span className="w-9 flex-shrink-0 text-right font-mono text-[11px] text-slate">
//                   {p.progress ?? 0}%
//                 </span>
//                 <Chip className={projectStatusClasses(p.status)}>{PROJECT_STATUS_LABELS[p.status]}</Chip>
//               </Link>
//             ))}
//           </div>
//         )}
//       </Card>
//     </div>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { listProjects, getProject } from "@/lib/api/projects";
import { listUsers } from "@/lib/api/users";
import type { Project, User } from "@/types";
import { Topbar } from "@/components/layout/Topbar";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { projectStatusClasses, PROJECT_STATUS_LABELS } from "@/lib/utils";

function Kpi({
  label,
  value,
  delta,
  tone = "flat",
}: {
  label: string;
  value: string | number;
  delta?: string;
  tone?: "up" | "warn" | "flat";
}) {
  const toneClass =
    tone === "up" ? "text-green-600" : tone === "warn" ? "text-red-600" : "text-slate";
  return (
    <div className="rounded-card border border-line bg-white p-4 sm:p-4.5">
      <div className="mb-2.5 truncate font-mono text-[10.5px] uppercase tracking-wide text-slate-light">
        {label}
      </div>
      <div className="font-display text-[22px] font-bold tracking-tight sm:text-[26px]">
        {value}
      </div>
      {delta && <div className={`mt-1 text-[11.5px] font-semibold ${toneClass}`}>{delta}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const { user, accessToken } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const projRes = await listProjects({ limit: 6 }, accessToken);

        // The list endpoint doesn't return `progress` (only GET /projects/:id does),
        // so fetch each project's detail in parallel to get its real progress %.
        const withProgress = await Promise.all(
          projRes.data.map(async (p) => {
            try {
              const detail = await getProject(p.id, accessToken);
              return { ...p, progress: detail.data.progress };
            } catch {
              return p; // fall back to list data if the detail fetch fails
            }
          })
        );

        setProjects(withProgress);

        if (user.role === "admin") {
          const userRes = await listUsers({ limit: 1 }, accessToken);
          setUserCount(userRes.pagination.total);
        }
      } catch {
        // fail quietly on dashboard — this is a summary view
      } finally {
        setLoading(false);
      }
    })();
  }, [user, accessToken]);

  if (!user) return null;

  const totalTasks = projects.reduce((sum, p) => sum + p._count.tasks, 0);

  return (
    <div>
      <Topbar
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        subtitle={
          user.role === "admin"
            ? "Here's what's happening across the system today."
            : user.role === "project_manager"
            ? "Here's how your projects are tracking today."
            : "Here's what's on your plate today."
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-3.5 lg:grid-cols-4">
        {user.role === "admin" && (
          <>
            <Kpi label="Total users" value={loading ? "—" : userCount ?? "—"} tone="up" delta="Active accounts" />
            <Kpi label="Total projects" value={loading ? "—" : projects.length} />
            <Kpi label="Total tasks" value={loading ? "—" : totalTasks} tone="up" />
            <Kpi
              label="Projects active"
              value={loading ? "—" : projects.filter((p) => p.status === "active").length}
            />
          </>
        )}
        {user.role === "project_manager" && (
          <>
            <Kpi label="My projects" value={loading ? "—" : projects.length} />
            <Kpi label="Total tasks" value={loading ? "—" : totalTasks} />
            <Kpi
              label="Active"
              value={loading ? "—" : projects.filter((p) => p.status === "active").length}
              tone="up"
            />
            <Kpi
              label="On hold"
              value={loading ? "—" : projects.filter((p) => p.status === "on_hold").length}
              tone="warn"
            />
          </>
        )}
        {user.role === "team_member" && (
          <>
            <Kpi label="My projects" value={loading ? "—" : projects.length} />
            <Kpi label="Total tasks in scope" value={loading ? "—" : totalTasks} />
            <Kpi
              label="Active projects"
              value={loading ? "—" : projects.filter((p) => p.status === "active").length}
              tone="up"
            />
            <Kpi
              label="Completed"
              value={loading ? "—" : projects.filter((p) => p.status === "completed").length}
            />
          </>
        )}
      </div>

      <Card title={user.role === "admin" ? "All projects" : "My projects"}>
        {loading ? (
          <p className="py-6 text-center text-xs text-slate-light">Loading...</p>
        ) : projects.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-light">No projects yet.</p>
        ) : (
          <div className="divide-y divide-line">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-3.5"
              >
                <div className="min-w-0 flex-1">
                  <b className="mb-1.5 block truncate text-[13.5px] font-semibold">{p.name}</b>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-indigo transition-[width] duration-300"
                      style={{ width: `${p.progress ?? 0}%` }}
                    />
                  </div>
                </div>
                <div className="flex flex-shrink-0 items-center justify-end gap-2.5 sm:gap-3.5">
                  <span className="w-9 flex-shrink-0 text-right font-mono text-[11px] tabular-nums text-slate">
                    {p.progress ?? 0}%
                  </span>
                  <Chip className={projectStatusClasses(p.status)}>
                    {PROJECT_STATUS_LABELS[p.status]}
                  </Chip>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}