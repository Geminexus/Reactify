import { CurrencyField, Page, TextareaField, toast } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";
import { useState } from "react";

interface Politica {
  freteGratisAcima: number | undefined;
  regras: string | undefined;
}

const salva: Politica = {
  freteGratisAcima: 299.9,
  regras: "Pedidos confirmados até as 14h saem no mesmo dia útil; depois disso, no dia seguinte.",
};

// Simula a ida ao servidor.
const esperar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function PoliticaDeFrete() {
  const [gravada, setGravada] = useState(salva);
  const [rascunho, setRascunho] = useState(salva);
  const alterada =
    rascunho.freteGratisAcima !== gravada.freteGratisAcima || rascunho.regras !== gravada.regras;
  return (
    <Page
      title="Política de frete"
      icon={<TruckIcon aria-hidden />}
      description="Mude um campo: a barra de salvar aparece no pé."
      width="narrow"
      saveBar={{
        dirty: alterada,
        onDiscard: () => setRascunho(gravada),
        // Devolver a `Promise` mostra "salvando" até ela terminar.
        onSave: async () => {
          await esperar(900);
          setGravada(rascunho);
          toast.success("Política de frete salva");
        },
      }}
    >
      <div className="flex flex-col gap-4 pb-20">
        <CurrencyField
          label="Frete grátis acima de"
          value={rascunho.freteGratisAcima}
          onChange={(valor) => setRascunho((atual) => ({ ...atual, freteGratisAcima: valor }))}
        />
        <TextareaField
          label="Regras de despacho"
          value={rascunho.regras}
          onChange={(valor) => setRascunho((atual) => ({ ...atual, regras: valor }))}
        />
      </div>
    </Page>
  );
}
