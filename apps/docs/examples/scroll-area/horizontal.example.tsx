import { ScrollArea } from "@geminexus/reactify";

const faixas = [
  { cep: "80000-000 a 82999-999", regiao: "Curitiba", prazo: "1 dia útil", frete: "R$ 12,90" },
  {
    cep: "83000-000 a 83999-999",
    regiao: "Região metropolitana",
    prazo: "2 dias úteis",
    frete: "R$ 18,50",
  },
  {
    cep: "84000-000 a 87999-999",
    regiao: "Interior do Paraná",
    prazo: "3 dias úteis",
    frete: "R$ 24,00",
  },
];

export default function FaixasDeFrete() {
  return (
    <ScrollArea
      direction="horizontal"
      scrollbar="always"
      label="Faixas de frete"
      className="w-full max-w-md rounded-lg border border-border"
    >
      <pre className="m-0 w-max p-4 font-mono text-meta text-foreground">
        {faixas
          .map(
            (faixa) =>
              `${faixa.cep}   ${faixa.regiao.padEnd(22)}${faixa.prazo.padEnd(14)}${faixa.frete}`,
          )
          .join("\n")}
      </pre>
    </ScrollArea>
  );
}
