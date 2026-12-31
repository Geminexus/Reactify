import { Collapsible, collapsibleParts, type CollapsibleProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import controlado from "../../../examples/collapsible/controlado.example.tsx?raw";
import emBloco from "../../../examples/collapsible/em-bloco.example.tsx?raw";
import fecharPorDentro from "../../../examples/collapsible/fechar-por-dentro.example.tsx?raw";
import filtros from "../../../examples/collapsible/filtros.example.tsx?raw";

// O Uso desenha um trecho de texto numa largura de leitura.
function ObservacoesDoPedido(props: Pick<CollapsibleProps, "block" | "chevron" | "disabled">) {
  return (
    <div className="w-full max-w-sm">
      <Collapsible {...props} trigger="Observações do pedido">
        <p className="m-0 pt-2 text-body text-muted-foreground">
          Entregar na portaria, das 9h às 18h. Ligar para Marina antes de descarregar.
        </p>
      </Collapsible>
    </div>
  );
}

export default defineComponentDoc({
  name: "Collapsible",
  slug: "collapsible",
  category: "contencao",
  summary:
    "Um trecho que abre e fecha no lugar, com a altura animada: filtros avançados, detalhes, opções que pouca gente mexe.",
  thumbnail: (
    <div className="w-64 rounded-lg border border-border bg-card p-3">
      <Collapsible trigger="Filtros avançados" defaultOpen block>
        <p className="m-0 pt-2 text-meta text-muted-foreground">Só entregas atrasadas.</p>
      </Collapsible>
    </div>
  ),
  thumbnailScale: 0.9,
  usage: {
    component: ObservacoesDoPedido,
    codeProps: { trigger: '"Observações do pedido"' },
    controls: [
      { prop: "block", kind: "switch" },
      { prop: "chevron", kind: "switch", initial: true },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["Collapsible"],
  anatomy: {
    parts: collapsibleParts,
    labels: {
      root: "Raiz",
      trigger: "Botão que abre e fecha",
      label: "Texto do botão",
      chevron: "Seta",
      panel: "Painel (anima a altura)",
      content: "Conteúdo (onde vai o respiro)",
    },
    render: (classNames) => (
      <div className="w-72 max-w-full">
        <Collapsible trigger="Detalhes do transporte" defaultOpen block classNames={classNames}>
          <p className="m-0 pt-2 text-body text-muted-foreground">Rápida Cargas, 3 caixas.</p>
        </Collapsible>
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Botão e conteúdo",
        text: "O caso comum é uma linha: `trigger` com o texto do botão e o conteúdo nos filhos. O painel anima a altura e recorta o conteúdo; o respiro vai no conteúdo (ou em `classNames.content`), nunca no painel, para o fechar não deixar sobra.",
        example: exampleRef("collapsible-filtros", { "filtros.tsx": filtros }),
      },
      {
        title: "Largura toda e seta",
        text: "Com `block`, o botão ocupa a largura do contêiner e a seta vai para o fim: serve dentro de um cartão. `chevron={false}` tira a seta. `defaultOpen` abre de início.",
        example: exampleRef("collapsible-em-bloco", { "em-bloco.tsx": emBloco }),
      },
      {
        title: "O conteúdo fecha o trecho",
        text: "Os filhos em função recebem `{ open, setOpen, toggle, close }`, e qualquer peça de dentro lê o mesmo por `useCollapsible()`: o botão Aplicar fecha sem estado no app. `keepMounted` mantém o conteúdo no DOM enquanto fechado, e o que foi digitado continua lá.",
        example: exampleRef("collapsible-fechar-por-dentro", {
          "fechar-por-dentro.tsx": fecharPorDentro,
        }),
      },
      {
        title: "Controlado, com o botão de fora",
        text: "Sem `trigger`, a peça é só o trecho: `open` e `onOpenChange` ficam com o app. O botão de fora leva `aria-expanded` e aponta o trecho por `aria-controls`, com o mesmo texto do `panelId`.",
        example: exampleRef("collapsible-controlado", { "controlado.tsx": controlado }),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Leva ao botão." },
      { keys: ["Enter", "Espaço"], action: "Abre ou fecha o trecho." },
    ],
    notes: [
      "O botão leva `aria-expanded` e `aria-controls` com o `id` do painel. Com o botão de fora, quem põe os dois é o app.",
      "Fechado, o conteúdo sai do DOM e do leitor de tela; com `keepMounted`, fica escondido (`hidden`).",
      "A altura abre na duração base e fecha na rápida; com movimento reduzido, troca direto. A seta gira junto.",
      "`disabled` tira o botão do clique e do Tab; o trecho fica como está.",
    ],
  },
  agent: {
    usage: `<Collapsible trigger="Filtros avançados">
  <FiltrosDoPedido />
</Collapsible>`,
  },
  related: ["Accordion", "ExpandableText", "Card"],
  whenToUse:
    "Use para um trecho só que a pessoa abre quando precisa: filtros avançados, detalhes de um pedido, um campo de cupom.\n\n- Para vários trechos em que abrir um fecha o outro, use o **Accordion**.\n- Para um texto longo cortado em linhas, com Ler mais, use o **ExpandableText**.\n- Não esconda aqui o que quase todo mundo precisa: deixe à vista.",
});
