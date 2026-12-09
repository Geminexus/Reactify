import { Tabs } from "@geminexus/reactify";

export default function CountAndDisabled() {
  return (
    <Tabs
      label="Seções da tarefa"
      tabs={[
        {
          value: "detalhes",
          label: "Detalhes",
          content: <p className="pt-4 text-body">Revisar o contrato do fornecedor até sexta.</p>,
        },
        {
          value: "comentarios",
          label: "Comentários",
          count: 3,
          content: <p className="pt-4 text-body">3 comentários de Bruno, Carla e Diego.</p>,
        },
        { value: "anexos", label: "Anexos", disabled: "Disponível depois de salvar a tarefa" },
      ]}
    />
  );
}
