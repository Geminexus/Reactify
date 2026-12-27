import { ButtonToggle, CallToAction, type CallToActionProps } from "@geminexus/reactify";
import { useState } from "react";

type Color = NonNullable<CallToActionProps["color"]>;

export default function CallColors() {
  const [color, setColor] = useState<Color>("primary");
  return (
    <div className="flex w-full flex-col gap-2 pt-4">
      <ButtonToggle
        label="Cor da superfície"
        mandatory
        className="self-center"
        value={[color]}
        onValueChange={([value]) => setColor(value as Color)}
        items={[
          { value: "neutral", label: "neutral" },
          { value: "primary", label: "primary" },
          { value: "inverse", label: "inverse" },
        ]}
      />
      {/* Na `primary`, o texto e os botões usam o par de contraste da marca:
          o botão em destaque fica claro, com o texto na cor dela. */}
      <CallToAction
        color={color}
        title="Leve a sua loja para o Balcão"
        description="Mais de 2 mil lojas fecham o caixa por aqui todo dia."
        actions={[
          { label: "Criar a conta", href: "/cadastro" },
          { label: "Ver os planos", href: "/precos" },
        ]}
      />
    </div>
  );
}
