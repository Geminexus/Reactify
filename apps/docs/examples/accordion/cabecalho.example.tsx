import { Accordion, Chip } from "@geminexus/reactify";
import { CreditCardIcon, PackageIcon, TruckIcon } from "lucide-react";

export default function RichHeader() {
  return (
    <div className="w-full max-w-xl">
      <Accordion
        variant="outlined"
        defaultValue="entrega"
        items={[
          {
            id: "itens",
            title: "Itens do pedido",
            description: "3 produtos, 1 volume",
            prependIcon: <PackageIcon aria-hidden />,
            // O selo fica dentro do botão do cabeçalho: nada clicável aqui.
            append: (
              <Chip variant="tonal" color="success" density="compact">
                Separado
              </Chip>
            ),
            content: "Luminária de mesa, cabo de 2 m e lâmpada de 9 W, embalados juntos.",
          },
          {
            id: "entrega",
            title: "Entrega",
            description: "Transportadora Rota Sul, previsão para sexta-feira",
            prependIcon: <TruckIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="progress" density="compact">
                Em transporte
              </Chip>
            ),
            content:
              "Saiu do centro de distribuição de Curitiba na terça-feira. O código de rastreio foi enviado por e-mail.",
          },
          {
            id: "pagamento",
            title: "Pagamento",
            description: "Cartão de crédito, em 3 parcelas sem juros",
            prependIcon: <CreditCardIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="warning" density="compact">
                Em análise
              </Chip>
            ),
            content:
              "A operadora costuma confirmar em até 1 hora. Você recebe um aviso quando aprovar.",
          },
        ]}
      />
    </div>
  );
}
