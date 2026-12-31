import { FormBuilder, parseMentions, toast } from "@geminexus/reactify";
import { z } from "zod";

const team = [
  { value: "ana", label: "Ana Lima", description: "Financeiro" },
  { value: "andre", label: "André Souza", description: "Estoque" },
  { value: "bruno", label: "Bruno Costa", description: "Entregas" },
  { value: "carla", label: "Carla Mendonça", description: "Atendimento" },
];

const schema = z.object({
  comment: z.string().min(1, "Escreva o comentário."),
});

export default function OrderCommentForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      fields={[
        {
          name: "comment",
          type: "mentions",
          label: "Comentário no pedido",
          placeholder: "Use @ para chamar alguém da equipe",
          options: team,
          rows: 3,
          maxRows: 6,
        },
      ]}
      submitLabel="Comentar"
      onSubmit={({ comment }) => {
        // O envio leva o texto com a marcação; aqui, quem avisar.
        const { mentions } = parseMentions(comment);
        toast.success(
          mentions.length === 0
            ? "Comentário salvo"
            : `Comentário salvo; ${mentions.map((mention) => mention.label).join(", ")} vai ser avisado`,
        );
      }}
    />
  );
}
