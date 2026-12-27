import { Accordion, Button, Chip } from "@geminexus/reactify";
import { BellIcon, CreditCardIcon, ReceiptTextIcon, TruckIcon } from "lucide-react";

export default function StoreSettings() {
  return (
    <div className="w-full max-w-2xl">
      <Accordion
        multiple
        separated
        variant="outlined"
        defaultValue={["fiscal"]}
        items={[
          {
            id: "pagamentos",
            title: "Pagamentos",
            description: "Pix, boleto e cartão em até 6 parcelas",
            prependIcon: <CreditCardIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="success" density="compact">
                Ativo
              </Chip>
            ),
            content: (
              <p>
                Os repasses caem na conta da loja em 2 dias úteis. O parcelamento sem juros vale
                para compras acima de R$ 120.
              </p>
            ),
          },
          {
            id: "fiscal",
            title: "Nota fiscal",
            description: "Certificado digital vence em 12 dias",
            prependIcon: <ReceiptTextIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="warning" density="compact">
                Atenção
              </Chip>
            ),
            content: (
              <div className="flex flex-col items-start gap-3">
                <p>
                  Sem um certificado válido, a loja não emite nota e os pedidos ficam parados no
                  faturamento.
                </p>
                <Button size="sm" variant="flat" color="primary">
                  Renovar certificado
                </Button>
              </div>
            ),
          },
          {
            id: "entregas",
            title: "Entregas",
            description: "2 transportadoras, retirada na loja desligada",
            prependIcon: <TruckIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="success" density="compact">
                Ativo
              </Chip>
            ),
            content: (
              <p>
                Rota Sul atende o Sul e o Sudeste; Expresso Norte, as demais regiões. O prazo
                mostrado no carrinho soma 1 dia de separação.
              </p>
            ),
          },
          {
            id: "avisos",
            title: "Avisos ao cliente",
            description: "Disponível no plano Loja Completa",
            prependIcon: <BellIcon aria-hidden />,
            disabled: true,
            content: "E-mail e mensagem a cada mudança de status do pedido.",
          },
        ]}
      />
    </div>
  );
}
