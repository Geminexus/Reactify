import { Banner, ButtonToggle, type BannerVariant, type KitTone } from "@geminexus/reactify";
import { useState } from "react";

const avisos: { color: KitTone; text: string }[] = [
  { color: "primary", text: "Frete grátis em pedidos acima de R$ 200 até domingo." },
  { color: "neutral", text: "Novos termos de uso valem a partir de 1º de março." },
  { color: "success", text: "A importação do estoque terminou: 1.248 produtos atualizados." },
  { color: "warning", text: "Manutenção marcada para sábado, das 22h às 23h." },
  { color: "danger", text: "O pagamento da assinatura foi recusado." },
];

export default function Tons() {
  const [variant, setVariant] = useState<BannerVariant>("flat");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Superfície"
        density="compact"
        mandatory
        className="self-start"
        value={[variant]}
        onValueChange={([next]) => next && setVariant(next as BannerVariant)}
        items={[
          { value: "flat", label: "flat" },
          { value: "tonal", label: "tonal" },
        ]}
      />
      <div className="flex flex-col gap-2">
        {avisos.map((aviso) => (
          // `urgent={false}`: cinco faixas de exemplo não são cinco alertas.
          <Banner key={aviso.color} color={aviso.color} variant={variant} urgent={false}>
            {aviso.text}
          </Banner>
        ))}
      </div>
    </div>
  );
}
