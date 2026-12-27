import { Feature, Grid } from "@geminexus/reactify";
import { AlertTriangleIcon, BadgeCheckIcon, ClockIcon, PaletteIcon } from "lucide-react";

export default function Colors() {
  return (
    <Grid minItemWidth={14} maxColumns={2} gap="lg" className="w-full">
      <Feature
        color="success"
        icon={<BadgeCheckIcon aria-hidden />}
        title="Pagamento confirmado"
        description="A baixa da fatura acontece sozinha quando o valor cai na conta."
      />
      <Feature
        color="warning"
        icon={<AlertTriangleIcon aria-hidden />}
        title="Estoque no limite"
        description="O aviso chega quando o saldo cruza o mínimo que você definiu."
      />
      <Feature
        color="info"
        icon={<ClockIcon aria-hidden />}
        title="Prazo à vista"
        description="Cada pedido mostra quanto tempo falta para a data prometida."
      />
      <Feature
        // Uma cor CSS livre: o quadro usa a cor em 14% e o ícone segue o texto.
        color="oklch(0.65 0.2 320)"
        icon={<PaletteIcon aria-hidden />}
        title="Vitrine com a sua marca"
        description="Cores, logo e domínio próprios na página de compra."
      />
    </Grid>
  );
}
