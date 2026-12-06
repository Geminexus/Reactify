import {
  ButtonToggle,
  Page,
  SwitchField,
  TextField,
  type ContainerWidth,
} from "@geminexus/reactify";
import { useState } from "react";

export default function Largura() {
  const [largura, setLargura] = useState<ContainerWidth>("narrow");
  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <ButtonToggle
        label="Largura da página"
        mandatory
        value={[largura]}
        onValueChange={([proxima]) => proxima && setLargura(proxima as ContainerWidth)}
        items={[
          { value: "full", label: "full" },
          { value: "contained", label: "contained" },
          { value: "narrow", label: "narrow" },
        ]}
        classNames={{ item: "font-mono" }}
      />
      {/* O contorno mostra até onde o conteúdo vai; as calhas ficam fora dele. */}
      <div className="rounded-lg border border-dashed border-border">
        <Page
          width={largura}
          title="Dados da loja"
          description="Como a loja aparece nas faturas e nos e-mails aos clientes."
        >
          <div className="flex flex-col gap-4">
            <TextField label="Razão social" defaultValue="Distribuidora Bom Preço Ltda." />
            <TextField label="E-mail das faturas" defaultValue="financeiro@bompreco.example.com" />
            <SwitchField label="Mandar a segunda via da fatura no vencimento" defaultValue />
          </div>
        </Page>
      </div>
    </div>
  );
}
