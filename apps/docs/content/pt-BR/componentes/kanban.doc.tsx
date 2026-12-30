import { Kanban, kanbanParts, type KanbanProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import estados from "../../../examples/kanban/estados.example.tsx?raw";
import funil from "../../../examples/kanban/funil.example.tsx?raw";
import limite from "../../../examples/kanban/limite.example.tsx?raw";
import muitasColunas from "../../../examples/kanban/muitas-colunas.example.tsx?raw";
import { etapas, pedidos } from "../../../examples/kanban/pedidos";
import pedidosDados from "../../../examples/kanban/pedidos.ts?raw";
import pedidosExemplo from "../../../examples/kanban/pedidos.example.tsx?raw";
import tarefas from "../../../examples/kanban/tarefas.example.tsx?raw";

// O Uso desenha os pedidos do dia; sem `onItemMove`, o quadro guarda o lugar novo sozinho.
function PedidosDoUso(props: Pick<KanbanProps, "readonly" | "loading">) {
  return (
    <Kanban
      {...props}
      label="Pedidos por etapa"
      columns={etapas}
      items={props.loading ? [] : pedidos}
    />
  );
}

export default defineComponentDoc({
  name: "Kanban",
  slug: "kanban",
  category: "dados",
  summary:
    "Quadro de colunas com cartões que mudam de coluna e de ordem: funil de vendas, pedidos por etapa, tarefas por status. Arrasto com mouse e toque, e o mesmo pelo teclado.",
  thumbnail: (
    <div className="w-[36rem]">
      <Kanban label="Pedidos por etapa" columns={etapas.slice(0, 2)} items={pedidos} readonly />
    </div>
  ),
  thumbnailScale: 0.5,
  usage: {
    component: PedidosDoUso,
    codeProps: { label: '"Pedidos por etapa"', columns: "etapas", items: "pedidos" },
    controls: [
      { prop: "readonly", kind: "switch" },
      { prop: "loading", kind: "switch" },
    ],
  },
  api: ["Kanban"],
  anatomy: {
    parts: kanbanParts,
    labels: {
      root: "Raiz (o quadro, que rola de lado)",
      column: "Coluna",
      columnHeader: "Cabeçalho da coluna",
      columnTitle: "Título da coluna",
      columnCount: "Contagem (e limite)",
      columnAction: "Ação do cabeçalho",
      columnReason: "Motivo da coluna fechada",
      columnBody: "Lista dos cartões",
      columnEmpty: "Vazio da coluna",
      columnFooter: "Rodapé da coluna",
      card: "Cartão",
      cardHandle: "Alça de arrasto (toque)",
      cardLabel: "Nome do cartão",
      cardDescription: "Descrição",
      cardReason: "Motivo do desabilitado",
      cardMeta: "Rodapé do cartão",
      dropIndicator: "Fio do destino",
      empty: "Vazio do quadro",
    },
    render: (classNames) => (
      <div className="w-[34rem]">
        <Kanban
          label="Pedidos por etapa"
          classNames={classNames}
          columns={[
            {
              id: "novo",
              title: "Novos",
              limit: 3,
              action: { label: "Novo", onSelect: () => {} },
            },
            { id: "entregue", title: "Entregues", disabled: "Fechamento em curso" },
          ]}
          items={[
            {
              id: "1042",
              column: "novo",
              label: "Pedido 1042",
              description: "Mercado Bom Preço",
              meta: "R$ 1.304,80",
            },
            { id: "1043", column: "novo", label: "Pedido 1043", disabled: "Aguardando pagamento" },
          ]}
          slots={{ columnFooter: ({ count }) => `${count} no total` }}
        />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Colunas, cartões e o aviso da mudança",
        text: "`columns` são as colunas, na ordem; `items`, os cartões, cada um com `id`, `column` e `label` (e, se quiser, `description` e `meta`). A ordem dentro da coluna é a dos dados. O app é dono dos dados: ao soltar, o `onItemMove` entrega `{ item, from, to, index, before, after }`, e o app grava a coluna e a posição. Sem atualizar os dados, o quadro mantém o cartão no lugar novo por conta própria, até os dados mudarem. Arraste um cartão, ou foque um e aperte espaço.",
        example: exampleRef(
          "kanban-pedidos",
          { "pedidos.tsx": pedidosExemplo, "pedidos.ts": pedidosDados },
          "wide",
        ),
      },
      {
        title: "Dados e cartão do app",
        text: "Com dados em outro formato, os `getItemId`, `getItemColumn` e `getItemLabel` dizem como ler cada item, e o `renderItem` desenha o conteúdo do cartão inteiro: a moldura, o arrasto e o teclado continuam os do kit. O slot `columnFooter` põe um rodapé depois dos cartões de cada coluna (aqui, o total da fase).",
        example: exampleRef("kanban-funil", { "funil.tsx": funil }, "wide"),
      },
      {
        title: "Limite, ação e coluna fechada",
        text: "Na coluna, `limit` mostra a contagem como “3/2” e pinta de aviso quando passa (avisa, não barra); `action` é a `ActionConfig` do cabeçalho; `empty` troca o texto da coluna vazia; e `disabled` fecha a coluna para cartões novos, com o motivo abaixo do título (os dela continuam saindo). No item, `disabled` trava o cartão no lugar, também com o motivo.",
        example: exampleRef(
          "kanban-limite",
          { "limite.tsx": limite, "pedidos.ts": pedidosDados },
          "wide",
        ),
      },
      {
        title: "Largura, rolagem e altura fixa",
        text: 'As colunas dividem a largura do quadro, e cada uma tem no mínimo 17rem (272px). Quando não cabem todas (a partir de quatro colunas num quadro de 1100px, e sempre no celular, onde cada coluna ocupa 85% da largura para a próxima aparecer na ponta), o quadro rola de lado com encaixe e a ponta esmaecida. A medida é a do quadro, não a da tela: dentro de um painel estreito ele rola igual. Com altura fixa na raiz (`className="h-96"`), cada coluna rola os cartões por dentro. Abra o quadro no celular.',
        example: exampleRef(
          "kanban-muitas-colunas",
          { "muitas-colunas.tsx": muitasColunas, "pedidos.ts": pedidosDados },
          "wide",
        ),
      },
      {
        title: "Carregando, vazio e somente leitura",
        text: "`loading` sem itens desenha o esqueleto com os títulos das colunas. Sem cartões, as colunas aparecem vazias; com `empty`, o recado toma o lugar delas. `readonly` deixa os cartões no lugar: sem arrasto, sem alça e sem pegar pelo teclado (as setas ainda levam o foco).",
        example: exampleRef(
          "kanban-estados",
          { "estados.tsx": estados, "pedidos.ts": pedidosDados },
          "wide",
        ),
      },
    ],
    examples: [
      {
        title: "Tarefas com responsável e selo",
        text: "O `meta` do cartão aceita qualquer nó: o selo do tipo e o avatar de quem é o responsável. O `onItemClick` abre a tarefa no clique e no Enter; arrastar não dispara o clique.",
        example: exampleRef(
          "kanban-tarefas",
          { "tarefas.tsx": tarefas, "pedidos.ts": pedidosDados },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Entra no quadro e sai dele: só um cartão é parada de Tab." },
      { keys: ["↑", "↓"], action: "Sem cartão pego, leva o foco ao cartão de cima ou de baixo." },
      { keys: ["←", "→"], action: "Sem cartão pego, leva o foco à coluna vizinha que tem cartão." },
      { keys: ["Home", "End"], action: "Vai ao primeiro e ao último cartão da coluna." },
      { keys: ["Espaço"], action: "Pega o cartão em foco; com ele pego, solta no lugar novo." },
      {
        keys: ["↑", "↓", "←", "→"],
        action:
          "Com o cartão pego, move uma posição ou uma coluna (pula a coluna fechada). Home e End levam ao topo e ao fim.",
      },
      {
        keys: ["Enter"],
        action: "Com o cartão pego, solta. Sem pegar, abre o cartão (o link ou o `onItemClick`).",
      },
      { keys: ["Esc"], action: "Cancela o movimento: o cartão volta ao lugar." },
    ],
    notes: [
      "Cada passo é anunciado ao leitor de tela: ao pegar (“Pedido 1042 pego. Coluna Novos, posição 1 de 2…”), a cada movimento, ao soltar e ao cancelar. Os textos saem das mensagens do kit e seguem o `locale`.",
      "O `onItemMove` só é chamado ao soltar: mover com as setas é provisório, e sair do quadro com o cartão pego cancela.",
      "Cada cartão que pode ser movido traz a dica de teclado como descrição (“Aperte espaço para pegar o cartão…”).",
      "No toque, o cartão é arrastado pela alça (44px), no canto; o resto do cartão rola a coluna e o quadro. Com o mouse, o cartão inteiro arrasta.",
      "A contagem da coluna tem nome próprio (“Cartões: 3, limite de 2”), e o limite não depende só da cor: o número mostra “3/2”.",
      "Em título de coluna ou nome de cartão que não é texto, passe `textValue`: é o que o anúncio lê.",
    ],
  },
  related: ["List", "DataTable", "Card", "Timeline"],
  whenToUse:
    "Use quando os itens passam por etapas e a pessoa os move entre elas: pedidos, negócios, tarefas, chamados.\n\n- Para uma lista só, sem etapas, use a **List**; para comparar muitos campos, a **DataTable**.\n- Para a história de um item no tempo, use a **Timeline**.\n- Fora do escopo, de propósito: raias (linhas que cruzam as colunas), reordenar as colunas e virtualizar muitos cartões. Acima de algumas centenas de cartões, filtre ou pagine no app.",
});
