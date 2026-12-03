import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireOrgMember } from "@/features/organizations/authz";
import {
  deleteProjectAction,
  updateProjectAction,
} from "@/features/projects/actions";
import { DeleteProjectDialog } from "@/features/projects/components/delete-project-dialog";
import { ProjectForm } from "@/features/projects/components/project-form";
import { getProjectByKey } from "@/features/projects/queries";

export const metadata: Metadata = { title: "Ajustes del proyecto" };

export default async function ProjectSettingsPage({
  params,
}: PageProps<"/orgs/[orgSlug]/projects/[projectKey]/settings">) {
  const { orgSlug, projectKey } = await params;
  const { organization } = await requireOrgMember(orgSlug, "admin");

  const project = await getProjectByKey(organization.id, projectKey);
  if (!project) notFound();

  return (
    <div className="mx-auto grid max-w-lg gap-8">
      <section className="grid gap-4">
        <h1 className="text-xl font-semibold">Ajustes del proyecto</h1>
        <ProjectForm
          action={updateProjectAction.bind(
            null,
            organization.slug,
            project.key,
          )}
          cancelHref={`/orgs/${organization.slug}/projects/${project.key}`}
          submitLabel="Guardar cambios"
          project={project}
        />
      </section>

      <section className="grid justify-items-start gap-2 border-t pt-4">
        <h2 className="font-medium">Eliminar proyecto</h2>
        <p className="text-sm text-muted-foreground">
          Su clave {project.key} no podrá volver a usarse en esta organización.
        </p>
        <DeleteProjectDialog
          action={deleteProjectAction.bind(
            null,
            organization.slug,
            project.key,
          )}
          projectName={project.name}
        />
      </section>
    </div>
  );
}
