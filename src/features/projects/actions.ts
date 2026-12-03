"use server";

import { z } from "zod";
import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { projects, taskStatuses } from "@/lib/db/schema";
import { requireOrgMember } from "@/features/organizations/authz";
import {
  createProjectSchema,
  updateProjectSchema,
  type ProjectFormState,
} from "./schema";

const DEFAULT_STATUSES = ["To Do", "In Progress", "Done"];

export async function createProjectAction(
  orgSlug: string,
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const { organization } = await requireOrgMember(orgSlug, "admin");

  const values = {
    name: String(formData.get("name") ?? ""),
    key: String(formData.get("key") ?? ""),
    description: String(formData.get("description") ?? ""),
  };
  const parsed = createProjectSchema.safeParse(values);

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }

  // Proyecto + estados en una transacción: toda tarea necesita un estado,
  // así que no debe existir un proyecto sin ellos.
  const project = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(projects)
      .values({ ...parsed.data, organizationId: organization.id })
      .onConflictDoNothing({
        target: [projects.organizationId, projects.key],
      })
      .returning({ id: projects.id, key: projects.key });

    if (!created) return null;

    await tx.insert(taskStatuses).values(
      DEFAULT_STATUSES.map((name, order) => ({
        projectId: created.id,
        name,
        order,
      })),
    );
    return created;
  });

  if (!project) {
    // La restricción también cuenta los proyectos borrados, a propósito:
    // así un ticket antiguo nunca acaba apuntando a otro proyecto.
    return {
      errors: { key: ["Esa clave ya se usa o se ha usado en otro proyecto"] },
      values,
    };
  }

  revalidatePath(`/orgs/${organization.slug}`, "layout");
  redirect(`/orgs/${organization.slug}/projects/${project.key}`);
}

export async function updateProjectAction(
  orgSlug: string,
  projectKey: string,
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const { organization } = await requireOrgMember(orgSlug, "admin");

  const values = {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
  };
  const parsed = updateProjectSchema.safeParse(values);

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const [updated] = await db
    .update(projects)
    .set(parsed.data)
    .where(
      and(
        eq(projects.organizationId, organization.id),
        eq(projects.key, projectKey),
        isNull(projects.deletedAt),
      ),
    )
    .returning({ key: projects.key });

  if (!updated) notFound();

  revalidatePath(`/orgs/${organization.slug}`, "layout");
  redirect(`/orgs/${organization.slug}/projects/${updated.key}`);
}

export async function deleteProjectAction(orgSlug: string, projectKey: string) {
  const { organization } = await requireOrgMember(orgSlug, "admin");

  const [deleted] = await db
    .update(projects)
    .set({ deletedAt: new Date() })
    .where(
      and(
        eq(projects.organizationId, organization.id),
        eq(projects.key, projectKey),
        isNull(projects.deletedAt),
      ),
    )
    .returning({ id: projects.id });

  if (!deleted) notFound();

  revalidatePath(`/orgs/${organization.slug}`, "layout");
  redirect(`/orgs/${organization.slug}`);
}
