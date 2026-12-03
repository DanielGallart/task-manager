"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ProjectFormState } from "../schema";

type ProjectFormProps = {
  action: (
    state: ProjectFormState,
    formData: FormData,
  ) => Promise<ProjectFormState>;
  cancelHref: string;
  submitLabel: string;
  // Si llega, estamos editando: la key se muestra pero no se puede cambiar.
  project?: { name: string; key: string; description: string | null };
};

const initialState: ProjectFormState = {};

export function ProjectForm({
  action,
  cancelHref,
  submitLabel,
  project,
}: ProjectFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="grid gap-4" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="name">Nombre</Label>
        <Input
          id="name"
          name="name"
          required
          defaultValue={state.values?.name ?? project?.name}
          aria-invalid={!!state.errors?.name}
          aria-describedby={state.errors?.name ? "name-error" : undefined}
        />
        {state.errors?.name && (
          <p id="name-error" className="text-sm text-destructive">
            {state.errors.name[0]}
          </p>
        )}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="key">Clave</Label>
        <Input
          id="key"
          name="key"
          required
          maxLength={10}
          className="uppercase"
          disabled={!!project}
          defaultValue={state.values?.key ?? project?.key}
          aria-invalid={!!state.errors?.key}
          aria-describedby="key-hint"
        />
        <p
          id="key-hint"
          className={
            state.errors?.key
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
        >
          {state.errors?.key?.[0] ??
            (project
              ? "La clave no se puede cambiar"
              : "Prefijo de los tickets, por ejemplo TASK para TASK-123. No se podrá cambiar.")}
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">Descripción (opcional)</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={state.values?.description ?? project?.description ?? ""}
          aria-invalid={!!state.errors?.description}
          aria-describedby={
            state.errors?.description ? "description-error" : undefined
          }
        />
        {state.errors?.description && (
          <p id="description-error" className="text-sm text-destructive">
            {state.errors.description[0]}
          </p>
        )}
      </div>
      {state.message && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Link href={cancelHref} className={buttonVariants({ variant: "outline" })}>
          Cancelar
        </Link>
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
