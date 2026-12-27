import { Button, Divider, dividerParts, type DividerProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import barraDeAcoes from "../../../examples/divider/barra-de-acoes.example.tsx?raw";
import decorativo from "../../../examples/divider/decorativo.example.tsx?raw";
import emPe from "../../../examples/divider/em-pe.example.tsx?raw";
import entrar from "../../../examples/divider/entrar.example.tsx?raw";
import feedPorDia from "../../../examples/divider/feed-por-dia.example.tsx?raw";
import resumoDoPedido from "../../../examples/divider/resumo-do-pedido.example.tsx?raw";
import rotulo from "../../../examples/divider/rotulo.example.tsx?raw";
import tracoEEspaco from "../../../examples/divider/traco-e-espaco.example.tsx?raw";

// O Uso desenha o fio entre dois blocos de texto, numa largura de leitura.
function EntreDoisBlocos(props: DividerProps) {
  return (
    <div className="w-full max-w-sm text-ui">
      <p>Pedido #4827 pago na terça-feira.</p>
      <Divider {...props} />
      <p className="text-muted-foreground">Entrega prevista para sexta-feira.</p>
    </div>
  );
}

export default defineComponentDoc({
  name: "Divider",
  slug: "divider",
  category: "dados",
  summary:
    "Fio que separa blocos de conteúdo, deitado ou em pé, com um rótulo opcional no meio: o “ou” entre dois caminhos, a data de um grupo.",
  thumbnail: (
    <div className="flex w-64 flex-col gap-3">
      <Button block>Entrar com a conta da empresa</Button>
      <Divider label="ou" />
      <Button variant="flat" color="primary" block>
        Entrar com e-mail
      </Button>
    </div>
  ),
  thumbnailScale: 0.8,
  usage: {
    component: EntreDoisBlocos,
    controls: [
      {
        prop: "label",
        kind: "switch",
        initial: true,
        on: { value: "Entrega", code: '"Entrega"' },
      },
      { prop: "labelPosition", kind: "segment", options: ["start", "center", "end"] },
      { prop: "line", kind: "segment", options: ["solid", "dashed"] },
      { prop: "spacing", kind: "segment", options: ["none", "sm", "md", "lg"], initial: "md" },
    ],
  },
  api: ["Divider"],
  anatomy: {
    parts: dividerParts,
    labels: {
      root: "Raiz",
      line: "Fio (cada trecho)",
      label: "Rótulo",
    },
    render: (classNames) => <Divider label="Hoje" classNames={classNames} className="w-72" />,
  },
  guide: {
    props: [
      {
        title: "Rótulo e posição",
        text: '`label` põe um texto, ou qualquer nó, no meio do fio. `labelPosition` é <ApiValues of="Divider.labelPosition" /> (padrão <ApiDefault of="Divider.labelPosition" />): no começo, o fio segue só depois do rótulo; no fim, só antes.',
        example: exampleRef("divider-rotulo", { "rotulo.tsx": rotulo }),
      },
      {
        title: "Traço e espaço",
        text: '`line` é <ApiValues of="Divider.line" />. `spacing` (<ApiValues of="Divider.spacing" />, padrão <ApiDefault of="Divider.spacing" />) dá o espaço antes e depois do fio; num contêiner com `gap` (uma `Stack`, um `flex`), deixe o padrão, que o `gap` já separa.',
        example: exampleRef("divider-traco-e-espaco", { "traco-e-espaco.tsx": tracoEEspaco }),
      },
      {
        title: "Em pé",
        text: '`orientation="vertical"` separa itens de uma mesma linha. O fio estica até a altura da linha (o pai é um `flex`), e o `spacing` passa a valer dos lados. Em pé não há rótulo: o `label` vale só no fio deitado.',
        example: exampleRef("divider-em-pe", { "em-pe.tsx": emPe }),
      },
      {
        title: "Só enfeite",
        text: "Por padrão, o fio é um separador de verdade. Quando ele só enfeita, `decorative` o tira da árvore de acessibilidade.",
        example: exampleRef("divider-decorativo", { "decorativo.tsx": decorativo }),
      },
    ],
    examples: [
      {
        title: "“Ou” entre duas formas de entrar",
        text: "Dois caminhos com o mesmo peso, e o “ou” no meio. Dentro da `Stack`, o fio não leva `spacing`.",
        example: exampleRef("divider-entrar", { "entrar.tsx": entrar }),
      },
      {
        title: "Datas num feed",
        text: 'Cada dia abre com o rótulo no começo do fio (`labelPosition="start"`), e o olho acha o grupo sem ler as horas.',
        example: exampleRef("divider-feed-por-dia", { "feed-por-dia.tsx": feedPorDia }),
      },
      {
        title: "Grupos numa barra de ações",
        text: "O fio em pé separa as ações comuns da que destrói. Uma classe de margem vertical na raiz o deixa mais curto que a barra.",
        example: exampleRef("divider-barra-de-acoes", { "barra-de-acoes.tsx": barraDeAcoes }),
      },
      {
        title: "Resumo de pedido",
        text: "O fio contínuo fecha a lista de itens; o tracejado, como no recibo, destaca o total.",
        example: exampleRef("divider-resumo-do-pedido", {
          "resumo-do-pedido.tsx": resumoDoPedido,
        }),
      },
    ],
  },
  a11y: {
    notes: [
      "O fio tem o papel `separator`, com `aria-orientation` igual a `orientation`: o leitor de tela anuncia a divisão.",
      "Com `decorative`, o papel é `none` e o fio some da árvore de acessibilidade. Use quando a separação já está dita de outro jeito (um título, uma lista) ou é só enfeite.",
      "Não dá foco nem responde ao teclado: é um separador parado, não a alça de um painel que redimensiona.",
      "Rótulo que é título de um grupo (a data de um feed) pede também uma estrutura que o leitor de tela percorra: uma seção ou uma lista por grupo.",
    ],
  },
  agent: {
    usage: '<Divider label="ou" />',
  },
  related: ["Stack", "Card", "List"],
  whenToUse:
    "Use para separar blocos que o espaço em branco sozinho não separa: dois caminhos (“ou”), grupos por data, o total de um resumo, grupos de ações numa barra.\n\n- Antes do fio, tente o espaço: `gap` maior na **Stack** costuma bastar.\n- Entre os itens de uma lista, use o `divider` da **List**.\n- Para seções com título, use o **Card** ou um título; o fio com rótulo não é um título.",
});
