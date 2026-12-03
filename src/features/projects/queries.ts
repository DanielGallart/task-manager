import "server-only";

import { cache } from "react";
import { and, asc, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { projects, taskStatuses } from "@/lib/db/schema";

// Todas las consultas reciben organizationId: es lo que aísla a cada tenant.
// Ese id debe venir de requireOrgMember, nunca directamente del cliente.
export async function getOrgProjects(organizationId: string) {
  return db
    .select({
      id: projects.id,
      name: projects.name,
      key: projects.key,
      description: projects.description,
    })
    .from(projects)
    .where(
      and(
        eq(projects.organizationId, organizationId),
        isNull(projects.deletedAt),
      ),
    )
    .orderBy(asc(projects.name));
}

export const getProjectByKey = cache(
  async (organizationId: string, key: string) => {
    const [project] = await db
      .select({
        id: projects.id,
        name: projects.name,
        key: projects.key,
        description: projects.description,
      })
      .from(projects)
      .where(
        and(
          eq(projects.organizationId, organizationId),
          eq(projects.key, key.toUpperCase()),
          isNull(projects.deletedAt),
        ),
      )
      .limit(1);

    return project ?? null;
  },
);

export async function getProjectStatuses(projectId: string) {
  return db
    .select({ id: taskStatuses.id, name: taskStatuses.name })
    .from(taskStatuses)
    .where(eq(taskStatuses.projectId, projectId))
    .orderBy(asc(taskStatuses.order));
}
