import type { Metadata } from "next";
import { requireOrgMember } from "@/features/organizations/authz";
import { createProjectAction } from "@/features/projects/actions";
import { ProjectForm } from "@/features/projects/components/project-form";

export const metadata: Metadata = { title: "Nuevo proyecto" };

export default async function NewProjectPage({
  params,
}: PageProps<"/orgs/[orgSlug]/projects/new">) {
  const { orgSlug } = await params;
  const { organization } = await requireOrgMember(orgSlug, "admin");

  return (
    <div className="mx-auto grid max-w-lg gap-4">
      <h1 className="text-xl font-semibold">Nuevo proyecto</h1>
      <ProjectForm
        action={createProjectAction.bind(null, organization.slug)}
        cancelHref={`/orgs/${organization.slug}`}
        submitLabel="Crear proyecto"
      />
    </div>
  );
}
