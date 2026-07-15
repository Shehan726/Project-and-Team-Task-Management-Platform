// "use client";

// import { useEffect, useState, useCallback } from "react";
// import Link from "next/link";
// import { useAuth } from "@/hooks/useAuth";
// import { listProjects } from "@/lib/api/projects";
// import type { Project, ProjectStatus } from "@/types";
// import { Topbar, SearchBox } from "@/components/layout/Topbar";
// import { Button } from "@/components/ui/Button";
// import { ProjectCard } from "@/components/projects/ProjectCard";

// const FILTERS: { label: string; value: ProjectStatus | "" }[] = [
//   { label: "All", value: "" },
//   { label: "Active", value: "active" },
//   { label: "Planned", value: "planned" },
//   { label: "Completed", value: "completed" },
//   { label: "On hold", value: "on_hold" },
// ];

// export default function ProjectListPage() {
//   const { user, accessToken } = useAuth();
//   const [projects, setProjects] = useState<Project[]>([]);
//   const [total, setTotal] = useState(0);
//   const [page, setPage] = useState(1);
//   const [search, setSearch] = useState("");
//   const [status, setStatus] = useState<ProjectStatus | "">("");
//   const [loading, setLoading] = useState(true);

//   const load = useCallback(async () => {
//     setLoading(true);
//     try {
//       const res = await listProjects(
//         { page, limit: 9, search: search || undefined, status: status || undefined },
//         accessToken
//       );
//       setProjects(res.data);
//       setTotal(res.pagination.total);
//     } finally {
//       setLoading(false);
//     }
//   }, [accessToken, page, search, status]);

//   useEffect(() => {
//     load();
//   }, [load]);

//   const canCreate = user?.role === "admin" || user?.role === "project_manager";

//   return (
//     <div>
//       <Topbar
//         title="Projects"
//         subtitle={`${total} project${total === 1 ? "" : "s"} you own or belong to.`}
//         actions={
//           canCreate ? (
//             <Link href="/projects/new">
//               <Button>
//                 <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
//                 New project
//               </Button>
//             </Link>
//           ) : undefined
//         }
//       />

//       <div className="mb-5 flex flex-wrap items-center gap-2.5">
//         <SearchBox placeholder="Search projects..." value={search} onChange={(v) => { setPage(1); setSearch(v); }} />
//         <div className="flex flex-wrap gap-1.5">
//           {FILTERS.map((f) => (
//             <button
//               key={f.label}
//               onClick={() => { setPage(1); setStatus(f.value); }}
//               className={`rounded-lg border px-3.5 py-2 font-mono text-[11.5px] font-semibold ${
//                 status === f.value ? "border-indigo bg-indigo text-white" : "border-line bg-white text-slate"
//               }`}
//             >
//               {f.label}
//             </button>
//           ))}
//         </div>
//       </div>

//       {loading ? (
//         <p className="py-16 text-center text-xs text-slate-light">Loading projects...</p>
//       ) : projects.length === 0 ? (
//         <p className="py-16 text-center text-xs text-slate-light">No projects found.</p>
//       ) : (
//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
//           {projects.map((p) => (
//             <ProjectCard key={p.id} project={p} />
//           ))}
//         </div>
//       )}

//       {total > 9 && (
//         <div className="mt-5 flex items-center justify-between">
//           <span className="text-xs text-slate">
//             Showing {(page - 1) * 9 + 1}–{(page - 1) * 9 + projects.length} of {total}
//           </span>
//           <div className="flex gap-1.5">
//             <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="h-[30px] w-[30px] rounded-md border border-line bg-white font-mono text-xs disabled:opacity-40">&larr;</button>
//             <button disabled={page * 9 >= total} onClick={() => setPage((p) => p + 1)} className="h-[30px] w-[30px] rounded-md border border-line bg-white font-mono text-xs disabled:opacity-40">&rarr;</button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { listProjects, getProject } from "@/lib/api/projects";
import type { Project, ProjectStatus } from "@/types";
import { Topbar, SearchBox } from "@/components/layout/Topbar";
import { Button } from "@/components/ui/Button";
import { ProjectCard } from "@/components/projects/ProjectCard";

const FILTERS: { label: string; value: ProjectStatus | "" }[] = [
  { label: "All", value: "" },
  { label: "Active", value: "active" },
  { label: "Planned", value: "planned" },
  { label: "Completed", value: "completed" },
  { label: "On hold", value: "on_hold" },
];

export default function ProjectListPage() {
  const { user, accessToken } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ProjectStatus | "">("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listProjects(
        { page, limit: 9, search: search || undefined, status: status || undefined },
        accessToken
      );

      // GET /projects (list) does NOT include `progress` — only GET /projects/:id does.
      // Without this step, every card falls back to `progress ?? 0` and shows 0%.
      const withProgress = await Promise.all(
        res.data.map(async (p) => {
          try {
            const detail = await getProject(p.id, accessToken);
            return { ...p, progress: detail.data.progress };
          } catch {
            return p;
          }
        })
      );

      setProjects(withProgress);
      setTotal(res.pagination.total);
    } finally {
      setLoading(false);
    }
  }, [accessToken, page, search, status]);

  useEffect(() => {
    load();
  }, [load]);

  const canCreate = user?.role === "admin" || user?.role === "project_manager";

  return (
    <div>
      <Topbar
        title="Projects"
        subtitle={`${total} project${total === 1 ? "" : "s"} you own or belong to.`}
        actions={
          canCreate ? (
            <Link href="/projects/new">
              <Button>
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
                New project
              </Button>
            </Link>
          ) : undefined
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <SearchBox placeholder="Search projects..." value={search} onChange={(v) => { setPage(1); setSearch(v); }} />
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              onClick={() => { setPage(1); setStatus(f.value); }}
              className={`rounded-lg border px-3.5 py-2 font-mono text-[11.5px] font-semibold ${
                status === f.value ? "border-indigo bg-indigo text-white" : "border-line bg-white text-slate"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="py-16 text-center text-xs text-slate-light">Loading projects...</p>
      ) : projects.length === 0 ? (
        <p className="py-16 text-center text-xs text-slate-light">No projects found.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}

      {total > 9 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-xs text-slate">
            Showing {(page - 1) * 9 + 1}–{(page - 1) * 9 + projects.length} of {total}
          </span>
          <div className="flex gap-1.5">
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="h-[30px] w-[30px] rounded-md border border-line bg-white font-mono text-xs disabled:opacity-40">&larr;</button>
            <button disabled={page * 9 >= total} onClick={() => setPage((p) => p + 1)} className="h-[30px] w-[30px] rounded-md border border-line bg-white font-mono text-xs disabled:opacity-40">&rarr;</button>
          </div>
        </div>
      )}
    </div>
  );
}