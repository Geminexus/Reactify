import { RelativeTime } from "@geminexus/reactify";

import { day, hour, useOpenedAt } from "./abertura";

const notes = [
  { id: "n1", text: "Cliente pediu entrega na portaria.", age: 2 * hour },
  { id: "n2", text: "Endereço conferido por telefone.", age: 3 * day },
  { id: "n3", text: "Cadastro aprovado pelo financeiro.", age: 26 * day },
  { id: "n4", text: "Primeira compra na loja.", age: 300 * day },
];

export default function AbsoluteAfterAWeek() {
  const openedAt = useOpenedAt();
  if (openedAt === undefined) return null;
  return (
    <ul className="flex w-full max-w-md flex-col gap-3">
      {notes.map((note) => (
        <li key={note.id} className="flex items-baseline justify-between gap-4">
          <span className="text-ui">{note.text}</span>
          {/* Até 7 dias, relativo; depois, a data. */}
          <RelativeTime
            value={openedAt - note.age}
            absoluteAfter={7 * day}
            format="date"
            className="shrink-0 text-meta text-muted-foreground"
          />
        </li>
      ))}
    </ul>
  );
}
