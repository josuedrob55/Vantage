import { prisma } from "@/lib/db";
import { ClaimButton } from "./ClaimButton";

export async function ProjectBoard() {
  const projects = await prisma.project.findMany({
    where: { status: "OPEN" },
    include: {
      company: true,
      _count: { select: { claims: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  if (projects.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-12 text-center">
        <p className="text-zinc-400">No projects available right now.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {projects.map((project) => (
        <div
          key={project.id}
          className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 flex flex-col"
        >
          <div className="flex-1">
            <h2 className="font-semibold text-lg">{project.title}</h2>
            <p className="text-zinc-500 text-sm mt-1">{project.company.name}</p>
            <p className="text-zinc-400 mt-3 line-clamp-2">{project.description}</p>
            <div className="flex gap-4 mt-4 text-sm text-zinc-500">
              <span>${Number(project.pay)}</span>
              <span>
                {project._count.claims} / {project.slots} slots
              </span>
              <span>
                Due {new Date(project.deadline).toLocaleDateString()}
              </span>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-800">
            <ClaimButton
              projectId={project.id}
              slotsUsed={project._count.claims}
              slots={project.slots}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
