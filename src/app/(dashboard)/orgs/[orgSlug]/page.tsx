import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { hasRole, requireOrgMember } from "@/features/organizations/authz";
import { getOrgProjects } from "@/features/projects/queries";

export const metadata: Metadata = { title: "Proyectos" };

export default async function OrgHomePage({
  params,
}: PageProps<"/orgs/[orgSlug]">) {
  const { orgSlug } = await params;
  const { organization, role } = await requireOrgMember(orgSlug);
  const projects = await getOrgProjects(organization.id);
  const canManage = hasRole(role, "admin");

  return (
    <div className="mx-auto grid max-w-3xl gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Proyectos</h1>
        {canManage && (
          <Link
            href={`/orgs/${organization.slug}/projects/new`}
            className={buttonVariants()}
          >
            Nuevo proyecto
          </Link>
        )}
      </div>

      {projects.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Todavía no hay proyectos en {organization.name}.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {projects.map((project) => (
            <li key={project.id}>
              <Link href={`/orgs/${organization.slug}/projects/${project.key}`}>
                <Card className="h-full transition-colors hover:bg-muted/50">
                  <CardHeader>
                    <CardTitle>{project.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {project.description ?? project.key}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
