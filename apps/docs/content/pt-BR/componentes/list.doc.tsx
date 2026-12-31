import { Chip, List, ListItem, listParts, type ListProps } from "@geminexus/reactify";
import { ClipboardCheckIcon, FileTextIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import entregasDoDia from "../../../examples/list/entregas-do-dia.example.tsx?raw";
import estados from "../../../examples/list/estados.example.tsx?raw";
import deslizar from "../../../examples/list/deslizar.example.tsx?raw";
import filaReordenavel from "../../../examples/list/fila-reordenavel.example.tsx?raw";
import listItem from "../../../examples/list/list-item.example.tsx?raw";
import metaEmColuna from "../../../examples/list/meta-em-coluna.example.tsx?raw";
import produtosComCapa from "../../../examples/list/produtos-com-capa.example.tsx?raw";
import produtosComFoto from "../../../examples/list/produtos-com-foto.ts?raw";
import produtosEmGrade from "../../../examples/list/produtos-em-grade.example.tsx?raw";
import produtosPorCodigo from "../../../examples/list/produtos-por-codigo.example.tsx?raw";
import rolagemInfinita from "../../../examples/list/rolagem-infinita.example.tsx?raw";
import rolagemInfinitaGrade from "../../../examples/list/rolagem-infinita-grade.example.tsx?raw";
import { tasks, type Task } from "../../../examples/list/tarefas";
import tarefasDados from "../../../examples/list/tarefas.ts?raw";
import tarefasDaEquipe from "../../../examples/list/tarefas-da-equipe.example.tsx?raw";

const taskItem = (task: Task) => ({
  id: task.id,
  title: task.title,
  description: task.notes,
  media: <ClipboardCheckIcon aria-hidden />,
  details: (
    <>
      <span>{task.assignee ?? "Sem responsável"}</span>
      <span>Prazo: {task.due}</span>
    </>
  ),
  status:
    task.status === "blocked" ? (
      <Chip variant="stamp" density="compact" color="danger">
        Bloqueada
      </Chip>
    ) : undefined,
});

// O Uso desenha as tarefas; o código mostra só as props dos controles.
function TasksOfUsage(props: Pick<ListProps<Task>, "layout" | "divider" | "density" | "loading">) {
  return (
    <List {...props} className="w-full" label="Tarefas da equipe" items={tasks} render={taskItem} />
  );
}

export default defineComponentDoc({
  name: "List",
  slug: "list",
  category: "contencao",
  summary:
    "Registros em linhas ou em grade de cartões, com mídia, carimbo, ações e destino, os estados de carregando, vazio e erro e a rolagem infinita (`hasMore` e `onEndReached`).",
  thumbnail: (
    <div className="w-[30rem]">
      <List
        label="Tarefas da equipe"
        layout="media"
        divider="line"
        items={tasks.slice(0, 2)}
        render={taskItem}
      />
    </div>
  ),
  thumbnailScale: 0.5,
  usage: {
    component: TasksOfUsage,
    codeProps: { label: '"Tarefas da equipe"', items: "tasks", render: "taskItem" },
    controls: [
      { prop: "layout", kind: "segment", options: ["simple", "media", "grid"], initial: "media" },
      { prop: "divider", kind: "segment", options: ["none", "line", "inset"], initial: "line" },
      { prop: "density", kind: "segment", options: ["compact", "default", "comfortable"] },
      { prop: "loading", kind: "switch" },
    ],
  },
  api: [
    "List",
    "ListItem",
    "ListItemPosition",
    "ListItemCover",
    "ListItemMedia",
    "ListItemTitle",
    "ListItemDescription",
    "ListItemDetails",
    "ListItemMeta",
    "ListItemStatus",
    "ListItemActions",
  ],
  anatomy: {
    // A List é `@container`: com largura fixa, o HTML pré-renderizado já sai
    // na largura certa (sem ela, a peça só ganha largura ao hidratar).
    width: 520,
    parts: listParts,
    labels: {
      item: "Cada item (linha ou cartão)",
      handle: "Alça de reordenar (com `reorderable`)",
      swipe: "Faixa da ação de deslizar (com `swipeActions`)",
      media: "Placa da mídia",
      actions: "Menu de ações",
      details: "Linha de dados secundários",
    },
    render: (classNames) => (
      <List
        label="Tarefas da equipe"
        layout="media"
        items={tasks.slice(0, 2)}
        classNames={classNames}
        render={(task) => ({
          ...taskItem(task),
          actions: [{ id: "concluir", label: "Concluir", onSelect: () => {} }],
        })}
      />
    ),
  },
  members: [
    {
      name: "ListItem",
      text: 'Um item de lista: ícone ou mídia, título, descrição, `meta` e ações. Por props, na `List ordered`, a posição entra sozinha. `href` ou `onClick` o tornam clicável, e `disabled` aceita o motivo (`disabled="Sem estoque"`). Vale na forma por props ou composta, com `ListItemMedia`, `ListItemTitle` e as outras peças. Dentro da `List` é o próprio `li`; sozinho, serve para montar uma lista própria.',
      example: exampleRef("list-list-item", { "list-item.tsx": listItem }, "wide"),
      thumbnail: (
        <ListItem
          className="w-80"
          icon={<FileTextIcon aria-hidden />}
          title="Fatura 0042 · Papelaria Ponto Final"
          description="Vence em 10 de dezembro."
          meta="há 2 dias"
        />
      ),
      thumbnailScale: 0.7,
    },
  ],
  guide: {
    props: [
      {
        title: "Linhas com ações e carimbo",
        text: "`render` converte cada registro no conteúdo do item: título, descrição, `details`, o carimbo em `status` e as `actions` (com o motivo do desabilitado). Abaixo de 640px de lista (`sm`), o carimbo desce para baixo do texto.",
        example: exampleRef(
          "list-tarefas-da-equipe",
          { "tarefas-da-equipe.tsx": tarefasDaEquipe, "tarefas.ts": tarefasDados },
          "wide",
        ),
      },
      {
        title: "Mídia e fio recuado",
        text: '`layout="media"` põe um ícone, avatar ou miniatura antes do texto, e `divider="inset"` recua o fio até o texto. `accent` tinge a placa com a cor da situação, como reforço do carimbo.',
        example: exampleRef(
          "list-entregas-do-dia",
          { "entregas-do-dia.tsx": entregasDoDia },
          "wide",
        ),
      },
      {
        title: "Grade com colunas por breakpoint",
        text: '`layout="grid"` desenha cartões, e `columns` dá as colunas pela largura da própria lista, não da tela: aqui uma, duas a partir de 640px (`sm`) e três a partir de 1024px (`lg`). Clicar escolhe o produto (`onItemClick` e `selected`). Troque a largura do quadro.',
        example: exampleRef(
          "list-produtos-em-grade",
          { "produtos-em-grade.tsx": produtosEmGrade },
          "wide",
        ),
      },
      {
        title: "Capa na grade",
        text: '`cover` põe a capa no topo do cartão da grade, de ponta a ponta, em qualquer densidade; o clique nela abre o item. Nas linhas, sem `media`, a mesma capa vira a miniatura (`mediaSize`, padrão `lg`, 56px). Com `layout={{ base: "media", md: "grid" }}`, o celular mostra as linhas com miniatura e a tela a partir de 768px (`md`), os cartões com capa. Use uma `Image` com `aspect` e `alt=""`: o título já nomeia o item. Na composição, a parte é o `ListItemCover`.',
        example: exampleRef(
          "list-produtos-com-capa",
          { "produtos-com-capa.tsx": produtosComCapa, "produtos-com-foto.ts": produtosComFoto },
          "wide",
        ),
      },
      {
        title: "Código à esquerda, preload e numeração",
        text: '`mediaSize="auto"` e `mediaFrame="none"` deixam o código do produto ocupar a mídia, em fonte mono por `classNames.media`. `itemProps` põe eventos e `data-*` no `li` de cada item: aqui o ponteiro dispara o preload. `ordered` numera a lista (`start` muda o primeiro número, útil na página 2). Para um item próprio, `renderItem` com `getItemId` devolve um `ListItem` composto com `ListItemTitle`, `ListItemDescription`, `ListItemDetails` e as outras partes.',
        example: exampleRef(
          "list-produtos-por-codigo",
          { "produtos-por-codigo.tsx": produtosPorCodigo },
          "wide",
        ),
      },
      {
        title: "Meta em coluna",
        text: 'O `meta` fica na linha do título, e a descrição usa a linha de baixo inteira. Com `metaLayout="column"` (ou o padrão em `KitDefaults.ListItem`), ele vira uma coluna ao lado do título e da descrição: cada filho de bloco é uma linha, aqui o código e os pacotes, e a descrição para antes dela. Por props, na lista `ordered`, a posição entra sozinha.',
        example: exampleRef("list-meta-em-coluna", { "meta-em-coluna.tsx": metaEmColuna }, "wide"),
      },
      {
        title: "Rolagem infinita",
        text: "`hasMore` e `onEndReached` carregam o resto conforme a pessoa rola: o kit chama `onEndReached` quando o fim chega a meia altura do rolador (o `main` da casca; fora dela, a tela), no máximo uma vez por estado. Num rolador próprio (painel com rolagem, `Dialog`), a lista carrega quando o fim aparece, sem antecipar. `loadingMore` desenha o esqueleto no fim, e `loadMoreError` troca o esqueleto pelo aviso com **Tentar de novo**, que chama `onEndReached`. Sem mais itens, `endLabel` (padrão: `messages.listEnd`; `false` some) fecha a lista. Num rolador próprio, `scrollRoot` (o elemento) volta a antecipar a carga; `slots.end` troca o fim inteiro (um botão **Carregar mais** com o `retry`, sem a carga automática), e `slotProps.end` leva atributos à área do fim. Aqui cada parte leva 1,2 s e a 2ª falha uma vez.",
        example: exampleRef(
          "list-rolagem-infinita",
          { "rolagem-infinita.tsx": rolagemInfinita },
          { layout: "app", width: "tablet" },
        ),
      },
      {
        title: "Rolagem infinita em grade",
        text: 'Em `layout="grid"` o esqueleto do fim ocupa uma fileira de cartões, nas mesmas colunas da lista. A parte `end` (`classNames.end`) e os `data-loading` e `data-error` dela estilizam a área do fim.',
        example: exampleRef(
          "list-rolagem-infinita-grade",
          { "rolagem-infinita-grade.tsx": rolagemInfinitaGrade },
          { layout: "app", width: "tablet" },
        ),
      },
      {
        title: "Reordenar",
        text: "Com `reorderable`, cada linha ganha uma alça: arraste com o mouse ou o dedo, ou foque a alça, aperte espaço, ande com as setas e solte com espaço (Esc cancela). O `onReorder` entrega os `items` na ordem nova para o app gravar; sem isso, a lista guarda a ordem até os dados mudarem. Item `disabled` fica no lugar. Vale nas linhas (`simple` e `media`) e com a lista inteira carregada: desligue quando os `items` vêm de uma busca, de uma ordenação ou de uma página, porque a posição na tela deixa de ser a posição real.",
        example: exampleRef(
          "list-fila-reordenavel",
          { "fila-reordenavel.tsx": filaReordenavel },
          "wide",
        ),
      },
      {
        title: "Deslizar",
        text: "`swipeActions` dá a cada item uma ação por lado (`start` e `end`, que seguem a direção do texto). No toque, a linha acompanha o dedo e mostra a faixa da ação; solta além do limiar (40% da largura, ou um deslize rápido), a ação roda, e antes dele a linha volta. É atalho só do toque: com o mouse a linha não desliza. A mesma ação entra sozinha no menu do item, que é onde o mouse, o teclado e o leitor de tela a acham. Cada ação é uma `ActionConfig`: com `confirm`, a caixa abre antes; com `onSelect` assíncrono, a linha fica em andamento. O desfazer é do app, num toast com ação. Só nas linhas (`simple` e `media`). Abra no celular (ou no modo de toque do navegador) para deslizar; aqui, use o menu de cada linha.",
        example: exampleRef("list-deslizar", { "deslizar.tsx": deslizar }, "wide"),
      },
      {
        title: "Carregando, vazio e erro",
        text: "`loading` sem itens desenha o esqueleto; com itens, eles ficam e aparece a marca Atualizando. `empty` diz o que falta e a ação que resolve, e a `query` com erro oferece Tentar de novo.",
        example: exampleRef(
          "list-estados",
          { "estados.tsx": estados, "tarefas.ts": tarefasDados },
          "wide",
        ),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Leva ao título de cada item com destino e ao menu de ações." },
      { keys: ["Enter"], action: "Abre o item (o link ou o `onItemClick`)." },
      {
        keys: ["Espaço", "Enter"],
        action: "Na alça (`reorderable`): pega a linha e, pega, solta no lugar novo.",
      },
      { keys: ["↑", "↓"], action: "Com a linha pega: sobe ou desce uma posição." },
      { keys: ["Home", "End"], action: "Com a linha pega: vai ao começo ou ao fim." },
      { keys: ["Esc"], action: "Com a linha pega: cancela e devolve a linha ao lugar." },
    ],
    notes: [
      "A lista tem o nome do `label`; cada item é um `li`.",
      "Na `List`, o `ListItem` é o próprio `li`; `ordered` usa `ol`, e a raiz é uma `div` que recebe `className` e as props nativas.",
      'O item atual (`selected`) marca `aria-current="true"`.',
      "Com `reorderable`, a alça é um botão com o nome do item (“Reordenar Pedido 1042”) e `aria-pressed` enquanto a linha está pega. Pegar, cada passo, soltar e cancelar são anunciados com a posição (“posição 2 de 5”). Sair da alça com a linha pega cancela o movimento.",
      "A alça é o único caminho do arrasto, com mouse e com toque (44px no toque): o resto da linha segue abrindo o item e rolando a página.",
      "Com `swipeActions`, deslizar é atalho do toque: toda ação de deslizar está também no menu de ações do item, com o mesmo nome, alcançável por Tab e pelo leitor de tela. A faixa que aparece no deslize é só visual (`aria-hidden`); a ação assíncrona deixa a linha `aria-busy` até terminar.",
      "O item que sai da lista com o foco dentro dele (ou com o menu dele aberto) entrega o foco ao item seguinte, ou ao de antes no fim da lista: o foco não volta ao começo da página.",
      'O item desabilitado não abre e o menu dele sai do Tab; passe o motivo em `disabled` (`disabled="Sem estoque"`), mostrado sob a descrição.',
    ],
  },
  related: ["DataTable", "TableFilters"],
  whenToUse:
    "Use para registros que se leem um a um: tarefas, entregas, clientes, produtos.\n\n- Para comparar por coluna, ordenar e marcar em lote, use a **DataTable**.\n- Para escolher entre opções de um campo, use os campos de escolha.",
});
