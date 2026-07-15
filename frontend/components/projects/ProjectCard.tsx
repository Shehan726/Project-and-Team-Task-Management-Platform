// import Link from "next/link";
// import type { Project } from "@/types";
// import { Avatar } from "@/components/ui/Avatar";
// import { Chip } from "@/components/ui/Chip";
// import { projectStatusClasses, PROJECT_STATUS_LABELS } from "@/lib/utils";

// export function ProjectCard({ project }: { project: Project }) {
//   const visibleMembers = project.members.slice(0, 3);
//   const overflow = project.members.length - visibleMembers.length;

//   return (
//     <Link
//       href={`/projects/${project.id}`}
//       className="block rounded-card border border-line bg-white p-4.5 transition-shadow hover:border-indigo-100 hover:shadow-md"
//     >
//       <div className="mb-3 m-5 flex items-start justify-between gap-2.5">
//         <h3 className="font-display text-[15.5px] font-semibold leading-snug">{project.name}</h3>
//         <Chip className={projectStatusClasses(project.status) + " flex-shrink-0"}>
//           {PROJECT_STATUS_LABELS[project.status]}
//         </Chip>
//       </div>

//       {project.description && (
//         <p className="mb-4 m-5 line-clamp-2 text-[12.5px] leading-relaxed text-slate">{project.description}</p>
//       )}

//       <div className="mb-3.5 m-5">
//         <div className="mb-1.5 ml-5 flex justify-between font-mono text-[11px] text-slate">
//           <span>PROGRESS</span>
//           <span>{project.progress ?? 0}%</span>
//         </div>
//         <div className="h-1.5 m-3 w-full overflow-hidden rounded-full bg-gray-100">
//           <div className="h-full rounded-full bg-indigo" style={{ width: `${project.progress ?? 0}%` }} />
//         </div>
//       </div>

//       <div className="flex items-center justify-between border-t border-line pt-3">
//         <div className="flex ml-3 mb-3">
//           {visibleMembers.map((m, i) => (
//             <div key={m.id} className={i > 0 ? "-ml-1.5" : ""}>
//               <Avatar name={m.user.name} size="xs" className="border-2 border-white" />
//             </div>
//           ))}
//           {overflow > 0 && (
//             <div className="-ml-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-gray-200 text-[9px] font-bold text-slate">
//               +{overflow}
//             </div>
//           )}
//         </div>
//         <span className="flex mr-5 mb-3 items-center gap-1 font-mono text-[11.5px] text-slate">
//           <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
//             <path d="M9 11l3 3L22 4" />
//             <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
//           </svg>
//           {project._count.tasks} tasks
//         </span>
//       </div>
//     </Link>
//   );
// }


import Link from "next/link";
import type { Project } from "@/types";
import { Avatar } from "@/components/ui/Avatar";
import { Chip } from "@/components/ui/Chip";
import { projectStatusClasses, PROJECT_STATUS_LABELS } from "@/lib/utils";

export function ProjectCard({ project }: { project: Project }) {
  const progress = project.progress ?? 0;
  const visibleMembers = project.members.slice(0, 3);
  const overflow = project.members.length - visibleMembers.length;

  return (
    <Link
      href={`/projects/${project.id}`}
      className="block rounded-card border border-line bg-white p-4.5 transition-shadow hover:border-indigo-100 hover:shadow-md"
    >
      <div className="mb-3 m-5 flex items-start justify-between gap-2.5">
        <h3 className="min-w-0  flex-1 truncate font-display text-[15.5px] font-semibold leading-snug">
          {project.name}
        </h3>
        <Chip className={`flex-shrink-0 ${projectStatusClasses(project.status)}`}>
          {PROJECT_STATUS_LABELS[project.status]}
        </Chip>
      </div>

      {project.description && (
        <p className="mb-4 ml-5 line-clamp-2 text-[12.5px] leading-relaxed text-slate">
          {project.description}
        </p>
      )}

      <div className="mb-3.5 m-5">
        <div className="mb-1.5  flex justify-between font-mono text-[11px] text-slate">
          <span>PROGRESS</span>
          <span className="tabular-nums">{progress}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-indigo transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-line pt-3">
        <div className="flex ml-3 mb-3">
          {visibleMembers.map((m, i) => (
            <div key={m.id} className={i > 0 ? "-ml-1.5" : ""}>
              <Avatar name={m.user.name} size="xs" className="border-2 border-white" />
            </div>
          ))}
          {overflow > 0 && (
            <div className="-ml-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-gray-200 text-[9px] font-bold text-slate">
              +{overflow}
            </div>
          )}
        </div>
        <span className="flex mr-3 mb-3 flex-shrink-0 items-center gap-1 font-mono text-[11.5px] text-slate">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
          </svg>
          {project._count.tasks} task{project._count.tasks === 1 ? "" : "s"}
        </span>
      </div>
    </Link>
  );
}