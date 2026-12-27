import { ActionBar, actionBarParts, type ActionBarProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { acoesDaFatura, enviarFatura } from "../../../examples/action-bar/acoes";
import acaoAssincrona from "../../../examples/action-bar/acao-assincrona.example.tsx?raw";
import acoes from "../../../examples/action-bar/acoes.tsx?raw";
import faturas from "../../../examples/action-bar/faturas.ts?raw";
import pedido from "../../../examples/action-bar/pedido.tsx?raw";
import novoClienteNoDialogo from "../../../examples/action-bar/novo-cliente-no-dialogo.example.tsx?raw";
import primariaComEstado from "../../../examples/action-bar/primaria-com-estado.example.tsx?raw";
import prioridade from "../../../examples/action-bar/prioridade.example.tsx?raw";
import recolher from "../../../examples/action-bar/recolher.example.tsx?raw";
import selecaoEmMassa from "../../../examples/action-bar/selecao-em-massa.example.tsx?raw";
import superficie from "../../../examples/action-bar/superficie.example.tsx?raw";

// O Uso desenha as ações da fatura; o código traz as props fixas e as dos controles.
function BarraDoUso(props: Omit<ActionBarProps, "primaryAction" | "actions">) {
  return (
    <ActionBar
      {...props}
      primaryAction={enviarFatura}
      actions={acoesDaFatura}
      className="w-full max-w-2xl"
    />
  );
}

export default defineComponentDoc({
  name: "ActionBar",
  slug: "action-bar",
  category: "contencao",
  summary:
    "As ações de uma página, de um painel ou de uma seleção: a principal sempre à vista e o resto recolhido em “Mais ações” quando falta largura.",
  thumbnail: (
    <div className="w-[30rem]">
      <ActionBar
        variant="bar"
        primaryAction={enviarFatura}
        actions={acoesDaFatura.slice(0, 2)}
        overflowBelow={false}
      >
        2 faturas marcadas
      </ActionBar>
    </div>
  ),
  thumbnailScale: 0.5,
  usage: {
    component: BarraDoUso,
    children: "Fatura 2026-0412",
    codeProps: { primaryAction: "enviarFatura", actions: "acoesDaFatura" },
    controls: [{ prop: "variant", kind: "segment", options: ["plain", "bar"], initial: "plain" }],
  },
  api: ["ActionBar"],
  anatomy: {
    parts: actionBarParts,
    labels: {
      start: "Início (o `children`)",
      action: "Ação secundária",
      primary: "Ação principal",
    },
    render: (classNames) => (
      <div className="w-[34rem] max-w-full">
        <ActionBar
          variant="bar"
          primaryAction={enviarFatura}
          actions={acoesDaFatura.slice(0, 2)}
          overflowBelow={false}
          classNames={classNames}
        >
          Fatura 2026-0412
        </ActionBar>
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Superfície",
        text: 'O padrão é <ApiDefault of="ActionBar.variant" />, solta, no cabeçalho da página ou no rodapé de um painel. `bar` é a barra de ferramentas, com fundo de folha, fio e raio, sobre a lista ou o editor que ela comanda.',
        example: exampleRef(
          "action-bar-superficie",
          { "superficie.tsx": superficie, "acoes.tsx": acoes },
          "wide",
        ),
      },
      {
        title: "Recolher em “Mais ações”",
        text: "A barra mede a própria largura menos o início. Sem lugar para tudo, as ações vão para “Mais ações” uma a uma, de trás para frente; abaixo de `overflowBelow` (em px), só a primária fica à vista. A destrutiva nunca fica ao lado da primária: vai sempre para o fim do menu, e confirma antes. Veja no Celular.",
        example: exampleRef(
          "action-bar-recolher",
          { "recolher.tsx": recolher, "acoes.tsx": acoes },
          "wide",
        ),
      },
      {
        title: "Prioridade ao recolher",
        text: 'Cada `ActionConfig` diz como recolhe: sem `priority`, sai primeiro; com `priority`, `1` é a que fica por mais tempo; `overflow: "never"` deixa a ação sempre à vista e `"always"`, sempre no menu. O menu guarda a ordem de `actions`. O `data-overflow` da barra diz o estado (`none`, `partial` ou `collapsed`) para o CSS e os testes.',
        example: exampleRef(
          "action-bar-prioridade",
          { "prioridade.tsx": prioridade, "pedido.tsx": pedido },
          "wide",
        ),
      },
      {
        title: "Motivo e carregando",
        text: "Toda ação é uma `ActionConfig`: com texto em `disabled`, a primária diz por que está bloqueada; com `loading`, fica desabilitada com o indicador. Num contêiner do tamanho do conteúdo, `overflowBelow={false}` desliga o recolher. `slotProps` troca o estilo dos botões (`primaryButton`, `button`) e do “Mais ações” (`overflowMenu`); `itemProps` põe eventos e `data-*` no elemento de cada ação.",
        example: exampleRef(
          "action-bar-primaria-com-estado",
          { "primaria-com-estado.tsx": primariaComEstado },
          "wide",
        ),
      },
      {
        title: "Ação assíncrona",
        text: "O `onSelect` que devolve uma promessa põe a ação em andamento sozinha, sem `useState` no app: fica desabilitada, com o indicador, até a promessa terminar (na barra e em “Mais ações”). No fim bom, o `successMessage` vira aviso. Se a promessa rejeitar, o kit avisa o erro: o `errorMessage` da ação, senão o detalhe que o erro traz (`detail` ou `problem.detail`), senão o texto genérico; nunca a `message` crua. Quem trata a falha no próprio `onSelect` (com `catch`) não recebe aviso. Exporte e depois fature.",
        example: exampleRef(
          "action-bar-acao-assincrona",
          { "acao-assincrona.tsx": acaoAssincrona },
          "wide",
        ),
      },
      {
        title: "Abrir um diálogo",
        text: "Com `dialog` (as props do `Dialog`), a ação abre o diálogo do kit, sem `open` nem `useState` de aberto no app. O diálogo fica na barra: lê as props atuais da ação (o `loading` do envio) e o contexto do app. O corpo e as `actions` em função recebem `{ close }`. Crie um cliente.",
        example: exampleRef("action-bar-novo-cliente-no-dialogo", {
          "novo-cliente-no-dialogo.tsx": novoClienteNoDialogo,
        }),
      },
    ],
    examples: [
      {
        title: "Seleção em massa",
        text: "O início diz quantas faturas a ação alcança e o total; sem marca, cada ação diz o motivo. Excluir confirma antes e limpa a seleção. Na `DataTable`, a mesma barra vem pronta com `selection.bulkActions`.",
        example: exampleRef(
          "action-bar-selecao-em-massa",
          { "selecao-em-massa.tsx": selecaoEmMassa, "faturas.ts": faturas },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Passa por cada ação à vista, na ordem da barra." },
      { keys: ["Enter", "Espaço"], action: "Dispara a ação ou abre “Mais ações”." },
    ],
    notes: [
      "Com `aria-label`, a barra é um `group` com esse nome: use-o quando há mais de uma barra na tela.",
      "A ação com motivo segue focável, e o motivo vira a descrição acessível.",
      "O texto do início que não cabe corta com o texto inteiro num tooltip, no mouse e no foco.",
      "Abaixo de 640px de tela, os botões têm 44px de altura (alvo de toque).",
    ],
  },
  related: ["Button", "ActionMenu", "DataTable"],
  whenToUse:
    "Use no cabeçalho de um registro, sobre uma lista ou num rodapé de painel, com uma ação principal e algumas secundárias.\n\n- No envio de um formulário, use os **Button** do próprio formulário.\n- Na linha de uma tabela ou lista, use só o **ActionMenu**, que ocupa menos.",
});
