import { CheckboxField, Stack } from "@geminexus/reactify";
import { useId } from "react";

const tarefas = [
  "Separar o pedido 4F2A9C",
  "Emitir a fatura FT-2026-0331",
  "Conferir o estoque de café de 500 g",
  "Ligar para a Padaria Estrela sobre a entrega atrasada",
];

export default function Tarefas() {
  const tituloId = useId();
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <h2 id={tituloId} className="m-0 text-title font-semibold">
        Tarefas de hoje
      </h2>
      {/* `render` troca a tag: a pilha vira a lista. O `role` devolve o anúncio
          de lista que o `list-none` tira no Safari com o VoiceOver. */}
      <Stack render={<ul />} role="list" aria-labelledby={tituloId} gap="xs" className="m-0 p-0">
        {tarefas.map((tarefa, indice) => (
          <li key={tarefa} className="list-none rounded-md border border-border px-3 py-2">
            <CheckboxField label={tarefa} defaultValue={indice === 0} />
          </li>
        ))}
      </Stack>
    </div>
  );
}
