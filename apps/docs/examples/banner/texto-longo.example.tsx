import { Banner } from "@geminexus/reactify";
import { CreditCardIcon, WrenchIcon } from "lucide-react";

export default function TextoLongo() {
  return (
    <div className="flex w-full flex-col gap-3">
      <Banner
        color="warning"
        variant="tonal"
        align="start"
        closable
        prependIcon={<CreditCardIcon aria-hidden />}
        action={{ label: "Atualizar cartão", onSelect: () => {} }}
      >
        O cartão final 4242 vence neste mês. Atualize a forma de pagamento até o dia 28 para a
        assinatura da loja não ser suspensa e os pedidos continuarem entrando.
      </Banner>
      <Banner color="neutral" closable prependIcon={<WrenchIcon aria-hidden />}>
        Manutenção marcada para sábado, das 22h às 23h: durante a janela, a emissão de faturas e a
        importação de estoque ficam indisponíveis. <a href="#status">Acompanhe o status</a>
      </Banner>
    </div>
  );
}
