import { ButtonToggle, List, Stack } from "@geminexus/reactify";
import { ClipboardListIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import type { Task } from "./tarefas";

const states = [
  { value: "loading", label: "Carregando" },
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
];

export default function ListStates() {
  const [selected, setSelected] = useState(["empty"]);
  const state = selected[0];
  const retry = () => setSelected(["loading"]);
  return (
    <Stack gap="md" className="w-full">
      <ButtonToggle
        label="Estado da lista"
        items={states}
        value={selected}
        onValueChange={setSelected}
        mandatory
      />
      {/* #region estados */}
      <List
        label="Tarefas da equipe"
        divider="line"
        items={[] as Task[]}
        loading={state === "loading"}
        query={state === "error" ? { status: "error", refetch: retry } : undefined}
        empty={{
          icon: <ClipboardListIcon aria-hidden />,
          title: "Nenhuma tarefa por aqui",
          description: "As tarefas da equipe aparecem aqui quando alguém cria a primeira.",
          action: { label: "Criar tarefa", icon: <PlusIcon aria-hidden />, onSelect: retry },
        }}
        render={(task) => ({ id: task.id, title: task.title, description: task.notes })}
      />
      {/* #endregion */}
    </Stack>
  );
}
