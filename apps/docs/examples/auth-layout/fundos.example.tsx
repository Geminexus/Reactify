import { AuthLayout, Button, ButtonToggle } from "@geminexus/reactify";
import { useState } from "react";

import { Marca } from "./marca";

type Backdrop = "grid" | "dots" | "glow";

export default function Backdrops() {
  const [backdrop, setBackdrop] = useState<Backdrop>("grid");
  return (
    <AuthLayout
      backdrop={backdrop}
      brand={<Marca />}
      title="Convite para a Loja Aurora"
      description="Marina Duarte convidou você para a equipe de atendimento."
      actions={
        <ButtonToggle
          label="Desenho de fundo"
          mandatory
          value={[backdrop]}
          onValueChange={([value]) => setBackdrop(value as Backdrop)}
          items={[
            { value: "grid", label: "grid" },
            { value: "dots", label: "dots" },
            { value: "glow", label: "glow" },
          ]}
        />
      }
      footer="O convite vale até 3 de janeiro."
    >
      <Button block variant="flat" color="primary">
        Aceitar o convite
      </Button>
      <Button block variant="text">
        Recusar
      </Button>
    </AuthLayout>
  );
}
