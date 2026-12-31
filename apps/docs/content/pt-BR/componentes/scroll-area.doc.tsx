import { ScrollArea, scrollAreaParts, type ScrollAreaProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import alturaMaxima from "../../../examples/scroll-area/altura-maxima.example.tsx?raw";
import historico from "../../../examples/scroll-area/historico.example.tsx?raw";
import horizontal from "../../../examples/scroll-area/horizontal.example.tsx?raw";

const avisos = [
  "Pedido 1042 saiu para entrega.",
  "Pagamento da fatura FAT-0318 aprovado.",
  "Estoque de café abaixo do mínimo.",
  "Pedido 1039 aguarda separação.",
  "Nova avaliação do cliente Mercado Bom Preço.",
  "Coleta da Rápida Cargas marcada para as 16h.",
  "Pedido 1043 criado pela Padaria Trigo Fino.",
  "Fatura FAT-0320 vence em 3 dias.",
];

// O Uso rola uma lista de avisos numa caixa de 11rem de altura.
function Avisos(props: Pick<ScrollAreaProps, "scrollbar" | "fade">) {
  return (
    <ScrollArea
      {...props}
      label="Avisos"
      className="h-44 w-full max-w-xs rounded-lg border border-border bg-card"
    >
      <ul className="m-0 flex list-none flex-col p-0">
        {avisos.map((aviso) => (
          <li key={aviso} className="border-b border-border px-4 py-3 text-ui last:border-b-0">
            {aviso}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}

export default defineComponentDoc({
  name: "ScrollArea",
  slug: "scroll-area",
  category: "casca",
  summary:
    "Uma região que rola por dentro, com a barra fina do kit, o esmaecimento na ponta que tem mais conteúdo e nome para o leitor de tela.",
  thumbnail: (
    <ScrollArea scrollbar="always" className="h-32 w-56 rounded-lg border border-border bg-card">
      <ul className="m-0 flex list-none flex-col p-0">
        {avisos.slice(0, 5).map((aviso) => (
          <li key={aviso} className="border-b border-border px-3 py-2 text-meta last:border-b-0">
            {aviso}
          </li>
        ))}
      </ul>
    </ScrollArea>
  ),
  thumbnailScale: 0.9,
  usage: {
    component: Avisos,
    codeProps: { label: '"Avisos"', className: '"h-44"' },
    controls: [
      { prop: "scrollbar", kind: "segment", options: ["auto", "always"], initial: "auto" },
      { prop: "fade", kind: "switch", initial: true },
    ],
  },
  api: ["ScrollArea"],
  anatomy: {
    parts: scrollAreaParts,
    labels: {
      root: "Raiz (onde vai a altura)",
      viewport: "Caixa que rola",
      scrollbar: "Barra",
    },
    render: (classNames) => (
      <ScrollArea
        scrollbar="always"
        classNames={classNames}
        className="h-32 w-64 max-w-full rounded-lg border border-border"
      >
        <ul className="m-0 flex list-none flex-col p-0">
          {avisos.map((aviso) => (
            <li key={aviso} className="px-3 py-2 text-meta">
              {aviso}
            </li>
          ))}
        </ul>
      </ScrollArea>
    ),
  },
  guide: {
    props: [
      {
        title: "Altura na raiz",
        text: 'A peça rola quando o conteúdo passa da altura dela. Dê a altura na raiz (`className="h-56"`) ou deixe-a ocupar o que sobra de uma coluna flex (`min-h-0 flex-1`). O `label` é o nome da região quando ela rola e recebe o foco.',
        example: exampleRef("scroll-area-historico", { "historico.tsx": historico }),
      },
      {
        title: "Altura máxima",
        text: 'Com `maxHeight`, a caixa cresce com o conteúdo e só rola depois do teto: número em texto é token de espaçamento (`"48"`), ou um valor CSS (`"20rem"`, `"50dvh"`). Acrescente itens e veja a barra e o esmaecimento aparecerem.',
        example: exampleRef("scroll-area-altura-maxima", { "altura-maxima.tsx": alturaMaxima }),
      },
      {
        title: "De lado, e barra sempre à vista",
        text: '`direction` é <ApiValues of="ScrollArea.direction" /> (padrão <ApiDefault of="ScrollArea.direction" />). `scrollbar="always"` deixa a barra à vista sempre que há o que rolar; no padrão (`auto`), ela aparece ao rolar, com o ponteiro sobre a área ou com o foco nela. Em `both` não há esmaecimento: as duas barras fazem o sinal.',
        example: exampleRef("scroll-area-horizontal", { "horizontal.tsx": horizontal }),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Leva à região, quando ela rola." },
      { keys: ["↑", "↓", "←", "→"], action: "Rolam a região em foco." },
      { keys: ["PageUp", "PageDown", "Home", "End"], action: "Rolam uma tela, ou até a ponta." },
    ],
    notes: [
      "A rolagem é a do navegador: roda, toque, teclado e leitor de tela seguem iguais. A peça só desenha a barra.",
      'Quando o conteúdo passa do tamanho, a caixa vira `role="region"` com o `label` e parada de Tab; sem `label`, leva o texto do idioma. Sem o que rolar, não é região nem parada de Tab.',
      "A barra some e volta pela opacidade, na duração rápida. O esmaecimento marca a ponta que esconde conteúdo; quem não o vê tem a barra.",
      "Em RTL, a barra vertical vai para o lado do início e a rolagem de lado segue a leitura.",
    ],
  },
  agent: {
    usage: `<ScrollArea className="h-64" label="Histórico do pedido">
  <HistoricoDoPedido />
</ScrollArea>`,
  },
  related: ["ScrollRow", "Card", "SplitLayout"],
  whenToUse:
    "Use quando um trecho da tela precisa rolar por dentro, com altura limitada: o histórico num painel, a lista longa dentro de um cartão, um bloco largo de texto.\n\n- Para uma fila de cartões ou de opções que rola de lado, com botões e encaixe, use a **ScrollRow**.\n- Para a tela inteira, deixe a página rolar: o `AppShell` já cuida disso.\n- Para uma tabela larga, a **Table** e a **DataTable** já rolam de lado sozinhas.",
});
