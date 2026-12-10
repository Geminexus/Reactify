import { Markdown } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import descricaoDeProduto from "../../../examples/markdown/descricao-de-produto.example.tsx?raw";
import documento from "../../../examples/markdown/documento.example.tsx?raw";
import links from "../../../examples/markdown/links.example.tsx?raw";
import slots from "../../../examples/markdown/slots.example.tsx?raw";
import stream from "../../../examples/markdown/stream.example.tsx?raw";

export default defineComponentDoc({
  name: "Markdown",
  slug: "markdown",
  category: "dados",
  summary:
    "O renderizador de Markdown do kit, com tabelas, listas de tarefa e código. Aguenta texto em stream sem piscar e não executa HTML cru.",
  thumbnail: (
    <Markdown className="w-80">
      {
        "### Pedido 2026-0457\n\nSaiu do **Depósito Sul** na terça.\n\n- [x] Separar os volumes\n- [ ] Agendar a coleta"
      }
    </Markdown>
  ),
  thumbnailScale: 0.75,
  usage: {
    component: Markdown,
    children:
      "O pedido **2026-0457** saiu para entrega. Acompanhe no [site da transportadora](https://rastreio.example.com/BR8812345).",
    controls: [
      { prop: "externalLinks", kind: "segment", options: ["new-tab", "same-tab"] },
      { prop: "streaming", kind: "switch" },
    ],
  },
  api: ["Markdown"],
  guide: {
    props: [
      {
        title: "Documento completo",
        text: "Títulos, listas, tabela, lista de tarefas, citação, código com botão de copiar e link, com o GFM. O bloco cercado é o `CodeBlock` do kit, com o mesmo tema.",
        example: exampleRef("markdown-documento", { "documento.tsx": documento }, "wide"),
      },
      {
        title: "Em stream",
        text: "Clique em Perguntar de novo. Com `streaming`, o fim pela metade não quebra o layout: a tabela espera a linha separadora e o código já aparece como código antes de a cerca fechar.",
        example: exampleRef("markdown-stream", { "stream.tsx": stream }, "wide"),
      },
      {
        title: "Links",
        text: 'O link relativo (`/pedidos/42`) vai pelo `linkRenderer` do `KitProvider`, na mesma aba, como o resto da navegação do app. O externo abre em nova aba com `rel="noreferrer noopener"`; `externalLinks="same-tab"` o mantém na mesma.',
        example: exampleRef("markdown-links", { "links.tsx": links }, "wide"),
      },
      {
        title: "Slots e classes por elemento",
        text: "`slots` troca o elemento inteiro, e `renderDefault()` desenha o padrão para embrulhá-lo sem perder a rolagem da tabela, o `rel` do link nem o nome da caixa de tarefa. `classNames` soma classes por elemento, como na citação, e `slotProps.codeBlock` ajusta o `CodeBlock` dos blocos cercados (`theme`, classes).",
        example: exampleRef("markdown-slots", { "slots.tsx": slots }, "wide"),
      },
    ],
    examples: [
      {
        title: "Descrição de produto",
        text: "A descrição que vem do cadastro, escrita em Markdown, dentro do cartão do produto.",
        example: exampleRef("markdown-descricao-de-produto", {
          "descricao-de-produto.tsx": descricaoDeProduto,
        }),
      },
    ],
  },
  a11y: {
    notes: [
      "Os títulos do texto saem nos níveis escritos (`##` vira `h2`): confira se cabem na hierarquia da página.",
      "Cada caixa da lista de tarefas é só de leitura e tem o texto do próprio item como nome.",
      "HTML cru sai como texto e link `javascript:` perde o destino; imagem de outra origem (fora de `allowedImageOrigins`) vira link.",
    ],
  },
  related: ["CodeBlock"],
  whenToUse:
    "Use para todo texto que chega em Markdown: mensagem de conversa, descrição de produto, notas de versão, arquivo `.md`.\n\n- Para texto que a pessoa digitou e precisa sair como veio, use texto puro.\n- Para um trecho de código isolado, use o **CodeBlock**.",
});
