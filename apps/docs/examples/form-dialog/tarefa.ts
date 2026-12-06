import type { FormEntry } from "@geminexus/reactify";
import { z } from "zod";

export const taskSchema = z.object({
  title: z.string().min(3, "Dê um título à tarefa."),
  assignee: z.string({ error: "Escolha quem faz." }),
  dueDate: z.date({ error: "Escolha o prazo." }),
  notes: z.string().max(200, "Use até 200 caracteres.").optional(),
});

export type Task = z.infer<typeof taskSchema>;

export const people = ["Renata Souza", "Diego Martins", "Lúcia Andrade"];

export const taskFields: FormEntry<Task>[] = [
  { name: "title", type: "text", label: "Título" },
  {
    name: "assignee",
    type: "select",
    label: "Responsável",
    options: people,
    colSpan: { base: 12, md: 6 },
  },
  { name: "dueDate", type: "date", label: "Prazo", colSpan: { base: 12, md: 6 } },
  { name: "notes", type: "textarea", label: "Observações", rows: 2 },
];
