import { Progress, progressParts, type ProgressProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import anexos from "../../../examples/progress/anexos.ts?raw";
import anexosDoPedido from "../../../examples/progress/anexos-do-pedido.example.tsx?raw";
import barraEAnel from "../../../examples/progress/barra-e-anel.example.tsx?raw";
import cores from "../../../examples/progress/cores.example.tsx?raw";
import envioDeNota from "../../../examples/progress/envio-de-nota.example.tsx?raw";
import etapas from "../../../examples/progress/etapas.ts?raw";
import indeterminado from "../../../examples/progress/indeterminado.example.tsx?raw";
import tamanhos from "../../../examples/progress/tamanhos.example.tsx?raw";
import textoDoValor from "../../../examples/progress/texto-do-valor.example.tsx?raw";

// O Uso desenha a importação com o rótulo fixo, numa largura de barra legível.
function ImportandoPedidos(props: Omit<ProgressProps, "label">) {
  return (
    <div className="flex w-72 max-w-full justify-center">
      <Progress {...props} label="Importando pedidos" className="w-full" />
    </div>
  );
}

export default defineComponentDoc({
  name: "Progress",
  slug: "progress",
  category: "feedback",
  summary:
    "O andamento de uma tarefa longa, em barra ou em anel, com a porcentagem ou sem saber quanto falta.",
  thumbnail: (
    <div className="flex w-72 items-center gap-6">
      <Progress label="Importando pedidos" value={64} showValue className="flex-1" />
      <Progress type="circular" label="Sincronizando clientes" value={72} showValue hideLabel />
    </div>
  ),
  thumbnailScale: 0.75,
  usage: {
    component: ImportandoPedidos,
    codeProps: { label: '"Importando pedidos"' },
    controls: [
      { prop: "type", kind: "segment", options: ["linear", "circular"] },
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"] },
      {
        prop: "color",
        kind: "color",
        options: ["progress", "success", "warning", "danger"],
        initial: "progress",
      },
      {
        prop: "value",
        kind: "switch",
        label: "value (40)",
        initial: true,
        on: { value: 40 },
      },
      { prop: "showValue", kind: "switch", initial: true },
      { prop: "hideLabel", kind: "switch" },
    ],
  },
  api: ["Progress"],
  anatomy: {
    parts: progressParts,
    labels: {
      label: "Rótulo",
      track: "Trilho",
      indicator: "Traço do andamento",
      value: "Valor",
    },
    render: (classNames) => (
      <div className="w-72">
        <Progress label="Importando pedidos" value={40} showValue classNames={classNames} />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Barra e anel",
        text: '`type="linear"` (padrão) é a barra, que ocupa a largura do contêiner; `type="circular"` é o anel, para onde não há largura. `showValue` mostra a porcentagem ao lado do rótulo ou no centro do anel.',
        example: exampleRef("progress-barra-e-anel", { "barra-e-anel.tsx": barraEAnel }),
      },
      {
        title: "Indeterminado",
        text: "Sem `value`, a peça diz que algo anda sem dizer quanto falta: um traço percorre a barra, ou um arco gira no anel. No movimento reduzido, fica cheia e esmaecida, parada.",
        example: exampleRef("progress-indeterminado", { "indeterminado.tsx": indeterminado }),
      },
      {
        title: "Máximo e texto do valor",
        text: "`max` é o valor que fecha a tarefa (padrão 100); sem `formatValue`, o valor mostrado é a porcentagem de `value/max`. Com ele, o texto é seu, mostrado e anunciado.",
        example: exampleRef("progress-texto-do-valor", { "texto-do-valor.tsx": textoDoValor }),
      },
      {
        title: "Tamanho",
        text: "`size` é `sm`, `md` (padrão) ou `lg`, ou um número em px: no anel, o diâmetro (32, 56 e 80px); na barra, a altura do trilho (4, 6 e 10px). Abaixo de 56px, o anel não mostra o valor.",
        example: exampleRef("progress-tamanhos", { "tamanhos.tsx": tamanhos }),
      },
      {
        title: "Cor",
        text: "O padrão é `progress`, o índigo de andamento. Use outro tom para o significado (`success`, `warning`, `danger`), não para enfeitar; `color` aceita também uma cor CSS.",
        example: exampleRef("progress-cores", { "cores.tsx": cores }),
      },
    ],
    examples: [
      {
        title: "Envio de nota fiscal",
        text: "Cada etapa avança a barra; `max` é o número de etapas e `formatValue` diz em qual se está. No fim, o aviso de sucesso toma o lugar da barra. Clique em Emitir nota.",
        example: exampleRef("progress-envio-de-nota", {
          "envio-de-nota.tsx": envioDeNota,
          "etapas.ts": etapas,
        }),
      },
      {
        title: "Anexos do pedido",
        text: "Um anel de 40px ao lado de cada arquivo, com `hideLabel`: o nome do arquivo já diz o que carrega. O terceiro ainda não sabe o tamanho e fica indeterminado.",
        example: exampleRef("progress-anexos-do-pedido", {
          "anexos-do-pedido.tsx": anexosDoPedido,
          "anexos.ts": anexos,
        }),
      },
    ],
  },
  a11y: {
    notes: [
      "É uma `progressbar` com o rótulo como nome; sem `label`, o nome é “Carregando”. Com `hideLabel`, o rótulo fica só para o leitor de tela.",
      "`aria-valuenow` acompanha o valor, e o texto de `formatValue` vira o `aria-valuetext`; no indeterminado, nenhum número é anunciado.",
      "O traço passa 3:1 contra o trilho e as superfícies em todo tom do kit.",
    ],
  },
  related: ["Skeleton", "Toaster"],
  whenToUse:
    "Use para uma tarefa longa: importação, envio de arquivo, emissão de nota.\n\n- Para carregar uma tela, use o **Skeleton**, com a forma do conteúdo.\n- Para a ação curta de um botão, use o `loading` do **Button**.",
});
