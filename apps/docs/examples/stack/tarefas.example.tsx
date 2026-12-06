import { CheckboxField, Stack } from "@geminexus/reactify";

const tarefas = [
  "Separar o pedido 4F2A9C",
  "Emitir a fatura FT-2026-0331",
  "Conferir o estoque de café de 500 g",
  "Ligar para a Padaria Estrela sobre a entrega atrasada",
];

export default function Tarefas() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <h2 id="tarefas-de-hoje" className="m-0 text-title font-semibold">
        Tarefas de hoje
      </h2>
      {/* `render` troca a tag: a pilha vira a lista, e cada filho um item. */}
      <Stack render={<ul />} aria-labelledby="tarefas-de-hoje" gap="xs" className="m-0 p-0">
        {tarefas.map((tarefa, indice) => (
          <li key={tarefa} className="list-none rounded-md border border-border px-3 py-2">
            <CheckboxField label={tarefa} defaultValue={indice === 0} />
          </li>
        ))}
      </Stack>
    </div>
  );
}
