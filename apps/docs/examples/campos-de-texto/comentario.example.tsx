import { useState } from "react";
import { Avatar, MentionsField, parseMentions, type FieldOption } from "@geminexus/reactify";

const person = (value: string, label: string, description: string): FieldOption => ({
  value,
  label,
  description,
  icon: <Avatar name={label} size="sm" alt="" />,
});

const team = [
  person("ana", "Ana Lima", "Financeiro"),
  person("andre", "André Souza", "Estoque"),
  person("bruno", "Bruno Costa", "Entregas"),
  person("carla", "Carla Mendonça", "Atendimento"),
];

export default function OrderComment() {
  // O valor é um texto só: cada menção vai escrita como `@[Rótulo](valor)`.
  const [comment, setComment] = useState("Oi, @[Bruno Costa](bruno), o pedido 1042 já saiu?");
  // `parseMentions` devolve o texto à vista e quem foi mencionado.
  const { mentions } = parseMentions(comment);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <MentionsField
        label="Comentário no pedido"
        placeholder="Use @ para chamar alguém da equipe"
        options={team}
        rows={3}
        maxRows={6}
        value={comment}
        onChange={setComment}
      />
      <p className="m-0 text-meta text-muted-foreground">
        {mentions.length === 0
          ? "Ninguém será avisado."
          : `Será avisado: ${mentions.map((mention) => mention.label).join(", ")}.`}
      </p>
    </div>
  );
}
