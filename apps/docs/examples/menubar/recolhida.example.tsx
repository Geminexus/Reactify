import { Menubar, toast } from "@geminexus/reactify";

export default function Recolhida() {
  return (
    <Menubar
      // Sempre recolhida, em qualquer largura; o padrão recolhe só no celular.
      collapsed
      collapsedLabel="Menu do pedido"
      menus={[
        {
          id: "arquivo",
          label: "Arquivo",
          actions: [
            {
              id: "novo",
              label: "Novo pedido",
              onSelect: () => toast.success("Pedido 1043 criado."),
            },
            {
              id: "imprimir",
              label: "Imprimir",
              onSelect: () => toast.info("Enviado para a impressora."),
            },
          ],
        },
        {
          id: "editar",
          label: "Editar",
          actions: [
            {
              id: "desfazer",
              label: "Desfazer",
              onSelect: () => toast.info("Última mudança desfeita."),
            },
          ],
        },
      ]}
    />
  );
}
