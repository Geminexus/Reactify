import { useState } from "react";
import { Link, MentionsField, parseMentions, Text } from "@geminexus/reactify";

const team = [
  { value: "ana", label: "Ana Lima", description: "Financeiro" },
  { value: "bruno", label: "Bruno Costa", description: "Entregas" },
  { value: "carla", label: "Carla Mendonça", description: "Atendimento" },
];

const orders = [
  { value: 1042, label: "Pedido 1042", description: "Mercearia Aurora, 3 itens" },
  { value: 1043, label: "Pedido 1043", description: "Padaria do Largo, 12 itens" },
  { value: 1044, label: "Pedido 1044", description: "Empório Central, 1 item" },
];

// Os mesmos gatilhos no campo e na leitura do valor.
const triggers = ["@", "#"];

/** O texto guardado, com um link em cada menção. */
function Note({ value }: { value: string }) {
  const { text, mentions } = parseMentions(value, { triggers });
  const pieces = [];
  let last = 0;
  for (const mention of mentions) {
    pieces.push(text.slice(last, mention.start));
    pieces.push(
      <Link
        key={mention.start}
        color="primary"
        underline="hover"
        href={mention.trigger === "#" ? `/pedidos/${mention.value}` : `/equipe/${mention.value}`}
      >
        {text.slice(mention.start, mention.end)}
      </Link>,
    );
    last = mention.end;
  }
  pieces.push(text.slice(last));
  return <Text className="whitespace-pre-wrap">{pieces}</Text>;
}

export default function PersonAndOrder() {
  const [note, setNote] = useState(
    "@[Bruno Costa](bruno), o #[Pedido 1042](1042) saiu sem a nota fiscal.",
  );
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <MentionsField
        label="Nota interna"
        hint="@ chama uma pessoa; # cita um pedido"
        options={team}
        triggers={{ "#": orders }}
        rows={3}
        value={note}
        onChange={setNote}
      />
      <div className="flex flex-col gap-1">
        <Text size="label" color="muted">
          Como a nota aparece depois
        </Text>
        <Note value={note} />
      </div>
    </div>
  );
}
