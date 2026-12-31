import { Faq, faqParts, type FaqProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import comBusca from "../../../examples/faq/com-busca.example.tsx?raw";
import duvidas from "../../../examples/faq/duvidas.example.tsx?raw";
import linkDireto from "../../../examples/faq/link-direto.example.tsx?raw";
import perguntas from "../../../examples/faq/perguntas.tsx?raw";
import respostaRica from "../../../examples/faq/resposta-rica.example.tsx?raw";

const items = [
  { id: "prazo", question: "Qual o prazo de entrega?", answer: "Até 5 dias úteis." },
  { id: "troca", question: "Como peço uma troca?", answer: "Pelo pedido, em até 30 dias." },
  { id: "frete", question: "O frete é grátis?", answer: "Em pedidos acima de R$ 200." },
];

// O Uso mostra três perguntas; os controles trocam a forma e a busca.
function DuvidasDoUso(props: Omit<FaqProps, "items">) {
  return (
    <Faq
      {...props}
      title="Perguntas frequentes"
      description="O que mais perguntam antes do primeiro pedido."
      anchorPrefix="uso-"
      defaultValue="prazo"
      items={items}
    />
  );
}

export default defineComponentDoc({
  name: "Faq",
  slug: "faq",
  category: "apresentacao",
  summary:
    "A seção de perguntas frequentes: o título de um lado, as perguntas do outro, com link direto por pergunta, busca e dados estruturados.",
  thumbnail: (
    <div className="w-[26rem]">
      <Faq layout="stacked" anchors={false} defaultValue="prazo" items={items.slice(0, 2)} />
    </div>
  ),
  usage: {
    component: DuvidasDoUso,
    codeProps: { title: '"Perguntas frequentes"', items: "{perguntas}" },
    controls: [
      { prop: "layout", kind: "segment", options: ["split", "stacked"] },
      { prop: "variant", kind: "segment", options: ["plain", "outlined", "tonal"] },
      { prop: "searchable", kind: "switch" },
    ],
  },
  api: ["Faq"],
  anatomy: {
    parts: faqParts,
    labels: {
      header: "Cabeçalho",
      eyebrow: "Rótulo",
      title: "Título",
      description: "Descrição",
      actions: "Ações",
      body: "Coluna das perguntas",
      search: "Busca",
      list: "Lista (o acordeão)",
      item: "Pergunta com a resposta",
      question: "Pergunta",
      answer: "Resposta",
      empty: "Busca sem resultado",
    },
    render: (classNames) => (
      <Faq
        eyebrow="Dúvidas"
        title="Perguntas frequentes"
        description="O que mais perguntam."
        actions={<span className="text-ui text-primary">Falar com o suporte</span>}
        layout="stacked"
        searchable
        anchors={false}
        defaultValue="prazo"
        classNames={classNames}
        items={items.slice(0, 2)}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "A seção de dúvidas",
        text: 'O caso comum: `title` e `items`, cada um com `id`, `question` e `answer`. As perguntas são um acordeão que abre uma por vez (`defaultValue` escolhe a que já vem aberta). No `layout="split"` (padrão), o título, a descrição e as `actions` ficam ao lado das perguntas a partir de 768px de contêiner e em cima delas abaixo disso; `stacked` deixa sempre em cima, centrado. As `actions` são o caminho de quem não achou a resposta.',
        example: exampleRef(
          "faq-duvidas",
          { "duvidas.tsx": duvidas, "perguntas.tsx": perguntas },
          "wide",
        ),
      },
      {
        title: "Busca nas perguntas",
        text: "Com `searchable`, um campo acima da lista filtra pela pergunta e pela resposta, sem ligar para caixa ou acento, e destaca o trecho achado na pergunta. Vale para listas longas (uma central de ajuda); com meia dúzia de perguntas, a busca só ocupa espaço. `slots.empty` troca o texto de quando nada casa e recebe `{ query }`.",
        example: exampleRef("faq-com-busca", {
          "com-busca.tsx": comBusca,
          "perguntas.tsx": perguntas,
        }),
      },
      {
        title: "Link direto e pergunta controlada",
        text: "Cada pergunta tem um endereço: `#faq-<id>` (`anchorPrefix` troca o começo, para duas listas na mesma página). Abrir a página com esse `#`, ou clicar num link para ele, abre a pergunta e rola até ela. `value` e `onValueChange` controlam a pergunta aberta (`null`: nenhuma). `anchors={false}` tira os endereços.",
        example: exampleRef("faq-link-direto", {
          "link-direto.tsx": linkDireto,
          "perguntas.tsx": perguntas,
        }),
      },
      {
        title: "Resposta rica e dados estruturados",
        text: "A `answer` aceita nó: uma lista, um link, o `Markdown` do kit. `structuredData` escreve junto do bloco os dados `FAQPage` (JSON-LD) que os buscadores leem, só com texto: a pergunta ou a resposta em nó entra pelo `questionText` e pelo `answerText`, e sem eles fica de fora, com aviso em dev. Use numa lista só por página. Para pôr os dados no `<head>` por conta própria, `faqStructuredData(perguntas)` devolve o objeto e `jsonLdScriptText(objeto)` o texto já escapado.",
        example: exampleRef("faq-resposta-rica", { "resposta-rica.tsx": respostaRica }),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Passa pela busca e por cada pergunta, na ordem da tela." },
      { keys: ["Enter", "Espaço"], action: "Abre ou fecha a pergunta em foco." },
      { keys: ["↓", "↑"], action: "Leva o foco à pergunta seguinte ou à anterior." },
      { keys: ["Home", "End"], action: "Leva o foco à primeira ou à última pergunta." },
    ],
    notes: [
      "O título da seção é um título de verdade (`headingLevel`, padrão 2) e cada pergunta é um botão dentro do título de um nível abaixo, com `aria-expanded`.",
      'A busca tem nome (o `searchLabel`), e a lista sem resultado avisa o leitor de tela (`role="status"`).',
      "O link direto leva o foco da rolagem à pergunta e a abre; a pergunta do link aparece mesmo com texto na busca.",
      "Os dados estruturados não aparecem na tela nem para o leitor de tela: são um bloco de dados, com `<`, `>` e `&` escapados, que o navegador não executa.",
      "Fechada, a resposta sai do DOM: a busca do navegador (Ctrl+F) não a acha. Para uma página de ajuda em que isso importa, mostre as respostas abertas com títulos e parágrafos.",
    ],
  },
  agent: {
    extras: [
      {
        name: "faqStructuredData",
        text: 'Os dados estruturados `FAQPage` (schema.org) sem a peça: `faqStructuredData([{ question, answer }])` devolve o objeto, só com texto puro (entrada sem pergunta ou sem resposta fica de fora). `jsonLdScriptText(objeto)` devolve o texto de um `<script type="application/ld+json">`, com `<`, `>` e `&` escapados para um texto do app não fechar a tag.',
        usage:
          'const data = faqStructuredData(questions);\n<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScriptText(data) }} />',
      },
    ],
  },
  related: ["Accordion", "Section", "CallToAction", "Markdown"],
  whenToUse:
    "Use para a seção de dúvidas de uma página de apresentação, de preços ou de ajuda: perguntas curtas, uma resposta por pergunta.\n\n- Para seções que abrem e fecham dentro de uma tela do app (configurações, detalhes de uma etapa), use o **Accordion**.\n- Para documentação longa, com várias respostas à vista ao mesmo tempo, escreva títulos e parágrafos: o acordeão esconde o texto da busca do navegador.",
});
