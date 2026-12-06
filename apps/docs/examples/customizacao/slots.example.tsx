import { OrdersScreen } from "./tela";

export default function PartSlots() {
  return (
    <OrdersScreen
      pagination={{
        pageSize: 3,
        // O slot troca o conteúdo do resumo; a região que anuncia e os botões
        // ficam com o kit. `renderDefault` desenha o "Página X de Y" do kit.
        slots: {
          summary: (_vars, renderDefault) => <>{renderDefault()} · 3 por página</>,
        },
      }}
    />
  );
}
