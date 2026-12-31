import { Meter, meterParts, type MeterProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import arco from "../../../examples/meter/arco.example.tsx?raw";
import faixas from "../../../examples/meter/faixas.example.tsx?raw";
import tamanhos from "../../../examples/meter/tamanhos.example.tsx?raw";

// O medidor do quadro de Uso: a medida é fixa, os controles mudam o resto.
function MedidorDeDisco(props: Omit<MeterProps, "label" | "value">) {
  return <Meter {...props} label="Armazenamento usado" value={72} className="w-64" />;
}

export default defineComponentDoc({
  name: "Meter",
  slug: "meter",
  category: "feedback",
  summary:
    "O medidor de uma escala conhecida: quanto do disco, do plano ou da meta está ocupado agora, em barra ou em arco, com faixas de cor.",
  thumbnail: (
    <div className="flex w-56 flex-col gap-4">
      <Meter label="Armazenamento usado" value={72} />
      <Meter label="Limite do plano" value={93} color="danger" />
    </div>
  ),
  usage: {
    component: MedidorDeDisco,
    codeProps: { label: '"Armazenamento usado"', value: "{72}" },
    controls: [
      { prop: "type", kind: "segment", options: ["linear", "gauge"] },
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"], initial: "md" },
      {
        prop: "color",
        kind: "color",
        options: ["primary", "progress", "success", "warning", "danger"],
        initial: "primary",
      },
    ],
  },
  api: ["Meter"],
  anatomy: {
    parts: meterParts,
    labels: {
      root: "Raiz (o medidor)",
      label: "Rótulo",
      track: "Trilho",
      indicator: "Traço",
      value: "Texto do valor",
    },
    render: (classNames) => (
      <Meter label="Armazenamento usado" value={72} classNames={classNames} className="w-64" />
    ),
  },
  guide: {
    props: [
      {
        title: "A escala e o texto",
        text: '`value` é a medida, de `min` (padrão <ApiDefault of="Meter.min" />) a `max` (padrão <ApiDefault of="Meter.max" />). `label` diz o que é medido e é o nome acessível. Sem mais nada, o texto do valor é a porcentagem da escala; `formatValue` o troca pelo que a pessoa precisa ler ("38 de 50 GB"). `size` é `"sm"`, `"md"`, `"lg"` ou um número em px, e `color`, um tom do kit ou uma cor CSS.',
        example: exampleRef("meter-tamanhos", { "tamanhos.tsx": tamanhos }),
      },
      {
        title: "Faixas",
        text: "`thresholds` divide a escala em faixas, cada uma com `from` (onde começa) e `color`. O traço fica com a cor da última faixa que o valor alcançou, na duração base, e o trilho ganha uma marca em cada divisa. A cor sozinha não diz o estado: deixe o texto do valor ou o rótulo dizer. A faixa em vigor sai também no `data-threshold` da raiz.",
        example: exampleRef("meter-faixas", { "faixas.tsx": faixas }),
      },
      {
        title: "Em arco",
        text: '`type="gauge"` desenha a meia volta, com o texto do valor no centro e o rótulo embaixo. `children` troca o que aparece no centro (o número grande com a unidade pequena); o leitor de tela segue ouvindo o texto do valor.',
        example: exampleRef("meter-arco", { "arco.tsx": arco }),
      },
    ],
    examples: [],
  },
  a11y: {
    notes: [
      'A raiz é um `role="meter"` com `aria-valuenow`, `aria-valuemin`, `aria-valuemax` e o texto do valor em `aria-valuetext`; o nome vem do `label` (com `hideLabel`, só para o leitor de tela).',
      "As cores das faixas passam 3:1 contra o trilho nos dois temas, mas a cor não é o único sinal: o texto do valor acompanha.",
      "O traço anda até o valor novo em 220ms; no movimento reduzido, troca direto.",
      "Medida não é andamento: para a tarefa que avança até terminar, o `Progress` anuncia o progresso.",
    ],
  },
  related: ["Progress", "Metric", "Rating", "DonutChart"],
  whenToUse:
    "Use para mostrar quanto de uma escala conhecida está ocupado agora: uso de disco, limite do plano, nota, meta do mês.\n\n- Para uma tarefa que avança até terminar (envio, importação), use o **Progress**.\n- Para o número em destaque com a variação, use a **Metric**; para a parte de um todo dividido em categorias, o **DonutChart**.\n- Para uma nota que a pessoa dá, use o **Rating**.",
});
