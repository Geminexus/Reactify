import { ButtonToggle, Footer, type FooterProps } from "@geminexus/reactify";
import { useState } from "react";

import { columns, legal } from "./links";
import { Brand } from "./marca";

type Tone = NonNullable<FooterProps["tone"]>;

export default function FooterTones() {
  const [tone, setTone] = useState<Tone>("inverse");
  return (
    <div className="flex w-full flex-col gap-4 pt-4">
      <ButtonToggle
        label="Fundo do rodapé"
        mandatory
        className="self-start"
        value={[tone]}
        onValueChange={([value]) => setTone(value as Tone)}
        items={[
          { value: "plain", label: "plain" },
          { value: "muted", label: "muted" },
          { value: "inverse", label: "inverse" },
        ]}
      />
      <Footer
        tone={tone}
        brand={<Brand />}
        description="Pedidos, estoque e faturas da sua loja num só lugar."
        columns={columns.slice(0, 3)}
        copyright="© 2026 Balcão Sistemas"
        legal={legal}
      />
    </div>
  );
}
