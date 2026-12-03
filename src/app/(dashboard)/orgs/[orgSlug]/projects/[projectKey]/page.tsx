import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { hasRole, requireOrgMember } from "@/features/organizations/authz";
import {
  getProjectByKey,
  getProjectStatuses,
} from "@/features/projects/queries";

export const metadata: Metadata = { title: "Proyecto" };

// Provisional: el tablero kanban sustituirá al listado de estados.
export default async function ProjectPage({
  params,
}: PageProps<"/orgs/[orgSlug]/projects/[projectKey]">) {
  const { orgSlug, projectKey } = await params;
  const { organization, role } = await requireOrgMember(orgSlug);

  const project = await getProjectByKey(organization.id, projectKey);
  if (!project) notFound();

  const statuses = await getProjectStatuses(project.id);
  const basePath = `/orgs/${organization.slug}/projects/${project.key}`;

  return (
    <div className="mx-auto grid max-w-3xl gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="grid gap-1">
          <p className="text-xs text-muted-foreground">{project.key}</p>
          <h1 className="text-xl font-semibold">{project.name}</h1>
          {project.description && (
            <p className="text-sm text-muted-foreground">
              {project.description}
            </p>
          )}
        </div>
        {hasRole(role, "admin") && (
          <Link
            href={`${basePath}/settings`}
            className={buttonVariants({ variant: "outline" })}
          >
            Ajustes
          </Link>
        )}
      </div>

      <ul className="flex flex-wrap gap-2 text-sm">
        {statuses.map((status) => (
          <li key={status.id} className="rounded-md bg-muted px-2 py-1">
            {status.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
