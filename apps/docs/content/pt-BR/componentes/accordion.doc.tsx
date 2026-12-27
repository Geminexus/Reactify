import {
  Accordion,
  AccordionItem,
  accordionParts,
  Chip,
  type AccordionVariant,
} from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import cabecalho from "../../../examples/accordion/cabecalho.example.tsx?raw";
import checkout from "../../../examples/accordion/checkout.example.tsx?raw";
import configuracoes from "../../../examples/accordion/configuracoes.example.tsx?raw";
import controlado from "../../../examples/accordion/controlado.example.tsx?raw";
import faqDaLoja from "../../../examples/accordion/faq-da-loja.example.tsx?raw";
import item from "../../../examples/accordion/item.example.tsx?raw";
import multiplo from "../../../examples/accordion/multiplo.example.tsx?raw";
import perguntasFonte from "../../../examples/accordion/perguntas.ts?raw";
import setaEDensidade from "../../../examples/accordion/seta-e-densidade.example.tsx?raw";
import variantes from "../../../examples/accordion/variantes.example.tsx?raw";

const perguntas = [
  {
    id: "prazo",
    title: "Qual o prazo de entrega?",
    content: "Capitais recebem em até 3 dias úteis; as demais cidades, em até 7.",
  },
  {
    id: "troca",
    title: "Como peço uma troca?",
    content: "Pela página do pedido, em até 30 dias depois da entrega.",
  },
  {
    id: "nota",
    title: "Onde encontro a nota fiscal?",
    content: "No e-mail de faturamento e na página do pedido.",
  },
];

interface UsageProps {
  variant?: AccordionVariant;
  separated?: boolean;
  multiple?: boolean;
  chevron?: "start" | "end";
}

// O Uso desenha as três perguntas numa largura de leitura; `multiple` troca o
// formato do valor, por isso as duas formas.
function PerguntasDaLoja({ multiple, ...props }: UsageProps) {
  return (
    <div className="w-full max-w-md">
      {multiple ? (
        <Accordion {...props} multiple items={perguntas} />
      ) : (
        <Accordion {...props} items={perguntas} />
      )}
    </div>
  );
}

export default defineComponentDoc({
  name: "Accordion",
  slug: "accordion",
  category: "contencao",
  summary:
    "Seções que abrem e fecham no lugar, uma embaixo da outra: perguntas frequentes, grupos de configuração, detalhes de uma etapa.",
  thumbnail: (
    <div className="w-80">
      <Accordion variant="outlined" defaultValue="prazo" items={perguntas} />
    </div>
  ),
  thumbnailScale: 0.7,
  usage: {
    component: PerguntasDaLoja,
    codeProps: { items: "perguntas" },
    controls: [
      { prop: "variant", kind: "segment", options: ["plain", "outlined", "tonal"] },
      { prop: "separated", kind: "switch" },
      { prop: "multiple", kind: "switch" },
      { prop: "chevron", kind: "segment", options: ["end", "start"], initial: "end" },
    ],
  },
  api: ["Accordion", "AccordionItem"],
  anatomy: {
    parts: accordionParts,
    labels: {
      root: "Raiz",
      item: "Item",
      header: "Título (h2 a h6)",
      trigger: "Botão do cabeçalho",
      icon: "Ícone",
      text: "Coluna de texto",
      title: "Título",
      description: "Descrição",
      append: "Conteúdo depois do título",
      chevron: "Seta",
      panel: "Painel que abre",
      content: "Conteúdo",
    },
    render: (classNames) => (
      <div className="w-96 max-w-full">
        <Accordion variant="outlined" defaultValue="entrega" classNames={classNames}>
          <AccordionItem
            id="entrega"
            title="Entrega"
            description="Previsão para sexta-feira"
            prependIcon={<TruckIcon aria-hidden />}
            append={
              <Chip variant="tonal" color="progress" density="compact">
                Em transporte
              </Chip>
            }
          >
            Saiu do centro de distribuição na terça-feira.
          </AccordionItem>
        </Accordion>
      </div>
    ),
  },
  members: [
    {
      name: "AccordionItem",
      text: "O item escrito como filho, no lugar de `items`: `id`, `title` e o conteúdo em `children`, com as mesmas `description`, `prependIcon`, `append` e `disabled`. Em função, o conteúdo recebe `{ open, close, toggle }` e age no próprio item. Só funciona dentro de um `Accordion`.",
      example: exampleRef("accordion-item", { "item.tsx": item }),
    },
  ],
  guide: {
    props: [
      {
        title: "Estilo e itens separados",
        text: '`variant` é <ApiValues of="Accordion.variant" /> (padrão <ApiDefault of="Accordion.variant" />): só os fios entre os itens, uma moldura ou um fundo suave. Com `separated`, cada item vira um bloco próprio, com espaço entre eles.',
        example: exampleRef("accordion-variantes", { "variantes.tsx": variantes }, "wide"),
      },
      {
        title: "Vários abertos",
        text: "Por padrão, abrir um item fecha o outro. Com `multiple`, ficam vários abertos, e `value`, `defaultValue` e `onValueChange` passam a trabalhar com a lista de `id`.",
        example: exampleRef("accordion-multiplo", { "multiplo.tsx": multiplo }),
      },
      {
        title: "Ícone, descrição e selo",
        text: "Cada item aceita `prependIcon`, uma `description` sempre à vista e `append`, o conteúdo entre o título e a seta (um `Chip` de status, uma contagem). O `append` fica dentro do botão do cabeçalho: nada clicável ali.",
        example: exampleRef("accordion-cabecalho", { "cabecalho.tsx": cabecalho }),
      },
      {
        title: "Seta e densidade",
        text: '`chevron="start"` leva a seta para antes do título, e o conteúdo alinha com ele; serve à lista que parece árvore. `density` muda a altura do cabeçalho; sem ela, vale a densidade da subárvore.',
        example: exampleRef(
          "accordion-seta-e-densidade",
          { "seta-e-densidade.tsx": setaEDensidade },
          "wide",
        ),
      },
      {
        title: "Controlado",
        text: "`value` com `onValueChange` deixa o app abrir e fechar de fora; `null` é tudo fechado. Sem controlar, `defaultValue` diz o que abre de início.",
        example: exampleRef("accordion-controlado", { "controlado.tsx": controlado }),
      },
    ],
    examples: [
      {
        title: "Perguntas frequentes da loja",
        text: 'A forma mais comum: as perguntas em `items`, no estilo `plain`, com a primeira aberta. O título da seção é um `h2`, e as perguntas saem em `h3` (o `headingLevel` padrão, <ApiDefault of="Accordion.headingLevel" />).',
        example: exampleRef("accordion-faq-da-loja", {
          "faq-da-loja.tsx": faqDaLoja,
          "perguntas.ts": perguntasFonte,
        }),
      },
      {
        title: "Configurações em grupos, com status",
        text: "Cada grupo de configuração é um bloco (`separated`, `outlined`), com o status no `append` e o resumo na `description`: dá para ler a situação da loja sem abrir nada. O grupo que o plano não cobre fica `disabled`.",
        example: exampleRef("accordion-configuracoes", { "configuracoes.tsx": configuracoes }),
      },
      {
        title: "Etapas que fecham ao concluir",
        text: "O botão de dentro do painel conclui a etapa e abre a próxima, pelo `value` controlado; na última, o `close` do conteúdo em função fecha o item. O selo Concluído aparece no `append`.",
        example: exampleRef("accordion-checkout", { "checkout.tsx": checkout }),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Passa por cada cabeçalho, na ordem da tela." },
      { keys: ["Enter", "Espaço"], action: "Abre ou fecha o item do cabeçalho em foco." },
    ],
    notes: [
      "Cada cabeçalho é um botão dentro de um título (`headingLevel`), com `aria-expanded`; o painel aberto é uma região com o nome do cabeçalho.",
      "Escolha o `headingLevel` pela página: um nível abaixo do título da seção em que o acordeão está.",
      "O item `disabled` não abre nem fecha. A `description` e o `append` entram no nome do botão: mantenha os dois curtos.",
      "Fechado, o conteúdo sai do DOM; `keepMounted` o mantém (para a busca da página ou o estado de um formulário).",
    ],
  },
  agent: {
    usage: `<Accordion
  items={[
    { id: "prazo", title: "Qual o prazo de entrega?", content: "Até 5 dias úteis." },
    { id: "troca", title: "Como peço uma troca?", content: "Pelo pedido, em até 30 dias." },
  ]}
/>`,
  },
  related: ["Tabs", "Stepper", "Card"],
  whenToUse:
    "Use para conteúdo que a pessoa abre um trecho por vez: perguntas frequentes, grupos de configuração, detalhes de cada etapa.\n\n- Para trocar de visão sem empilhar, use as **Tabs**.\n- Para um texto longo com Ler mais, use o **ExpandableText**.\n- Para etapas em ordem com avanço e validação, use o **Stepper**.\n- Não esconda no acordeão o que quase todo mundo precisa ler: deixe à vista.",
});
