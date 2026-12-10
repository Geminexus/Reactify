import { TruncatedText, TruncatedTextGroup, type TruncatedTextProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import clientes from "../../../examples/truncated-text/clientes.example.tsx?raw";
import grupo from "../../../examples/truncated-text/grupo.example.tsx?raw";
import link from "../../../examples/truncated-text/link.example.tsx?raw";
import linhas from "../../../examples/truncated-text/linhas.example.tsx?raw";
import termo from "../../../examples/truncated-text/termo.example.tsx?raw";
import umaLinha from "../../../examples/truncated-text/uma-linha.example.tsx?raw";

const longName = "Distribuidora Horizonte de Materiais de Construção e Acabamento Ltda.";

// O Uso corta o nome do cliente numa coluna de 16rem; o código traz as props fixas e as dos controles.
function CustomerName(props: Pick<TruncatedTextProps, "lines">) {
  return <TruncatedText {...props} className="max-w-64 text-ui" text={longName} />;
}

export default defineComponentDoc({
  name: "TruncatedText",
  slug: "truncated-text",
  category: "dados",
  summary:
    "Texto que corta com reticências quando não cabe, em uma linha ou em várias. Cortado, abre o texto inteiro num tooltip no mouse e no foco.",
  thumbnail: (
    <div className="flex w-48 flex-col gap-2 rounded-lg border border-border bg-card p-3 text-ui">
      <TruncatedText text={longName} />
      <TruncatedText text="Empório Vida Plena Produtos Naturais" />
      <TruncatedText text="Mercado Central" />
    </div>
  ),
  thumbnailScale: 0.9,
  usage: {
    component: CustomerName,
    codeProps: { text: "cliente.nome", className: '"max-w-64 text-ui"' },
    controls: [{ prop: "lines", kind: "switch", label: "lines={2}", on: { value: 2 } }],
  },
  api: ["TruncatedText", "TruncatedTextGroup"],
  members: [
    {
      name: "TruncatedTextGroup",
      text: "Envolve vários textos cortados na mesma área (as células de uma tabela): os tooltips dividem o atraso, e passar de um nome ao outro abre na hora.",
      example: exampleRef("truncated-text-grupo", { "grupo.tsx": grupo }, "wide"),
    },
  ],
  guide: {
    props: [
      {
        title: "Uma linha",
        text: "A largura vem do pai ou do `className` (`max-w-*`). Cortado, o texto vira parada de Tab e abre inteiro no tooltip; inteiro, nada muda. `slotProps.tooltip` ajusta o balão (`align`, `className`).",
        example: exampleRef("truncated-text-uma-linha", { "uma-linha.tsx": umaLinha }),
      },
      {
        title: "Várias linhas",
        text: "Com `lines`, o texto quebra e corta no fim da última linha. A descrição curta cabe e não vira parada de Tab.",
        example: exampleRef("truncated-text-linhas", { "linhas.tsx": linhas }, "wide"),
      },
      {
        title: "Termo em destaque",
        text: "Em `children`, o resultado da busca desenha o termo marcado; o `text` segue no tooltip e na medida, e precisa dizer o mesmo, só sem formatação. Mude a busca.",
        example: exampleRef("truncated-text-termo", { "termo.tsx": termo }),
      },
      {
        title: "Como link",
        text: "Com `render`, o próprio link corta e abre o tooltip, com o foco do link.",
        example: exampleRef("truncated-text-link", { "link.tsx": link }),
      },
    ],
    examples: [
      {
        title: "Clientes numa coluna estreita",
        text: "Nome e e-mail em cartão estreito, cada um cortado na própria linha; o grupo divide o atraso dos tooltips.",
        example: exampleRef("truncated-text-clientes", { "clientes.tsx": clientes }),
      },
    ],
  },
  a11y: {
    keys: [{ keys: ["Tab"], action: "Leva ao texto cortado e abre o tooltip com ele inteiro." }],
    notes: [
      "O texto inteiro fica sempre no DOM: o leitor de tela lê tudo, cortado ou não.",
      "O texto inteiro não vira parada de Tab nem abre tooltip.",
      "O tooltip abre no mouse e no foco; no toque não há mouse, então não use o corte como a única forma de ler um nome no celular.",
    ],
  },
  related: ["Tooltip", "DataTable"],
  whenToUse:
    "Use para nome de cliente, produto ou arquivo numa célula, trilha ou cartão estreito, e para a descrição curta de um cartão (`lines`).\n\n- Para texto que a pessoa precisa ler inteiro (instrução, erro), deixe quebrar a linha.\n- Nunca use o `title` nativo: ele não abre no teclado nem no toque.",
});
