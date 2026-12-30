import { ButtonToggle, buttonToggleParts, type ButtonToggleProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import alternarVisualizacao from "../../../examples/button-toggle/alternar-visualizacao.example.tsx?raw";
import entregas from "../../../examples/button-toggle/entregas.ts?raw";
import faturamentoPorPeriodo from "../../../examples/button-toggle/faturamento-por-periodo.example.tsx?raw";
import formaDeEntrega from "../../../examples/button-toggle/forma-de-entrega.example.tsx?raw";
import formatacao from "../../../examples/button-toggle/formatacao.example.tsx?raw";
import periodoComMotivo from "../../../examples/button-toggle/periodo-com-motivo.example.tsx?raw";
import { periodos } from "../../../examples/button-toggle/periodos";
import periodosSource from "../../../examples/button-toggle/periodos.ts?raw";
import statusPorBreakpoint from "../../../examples/button-toggle/status-por-breakpoint.example.tsx?raw";
import variantes from "../../../examples/button-toggle/variantes.example.tsx?raw";

// O Uso desenha os períodos do relatório; o código traz as props fixas e as dos controles.
function PeriodoDoUso(props: Omit<ButtonToggleProps, "label" | "items">) {
  return (
    <ButtonToggle {...props} label="Período do relatório" items={periodos} defaultValue={["30"]} />
  );
}

export default defineComponentDoc({
  name: "ButtonToggle",
  slug: "button-toggle",
  category: "selecao",
  summary:
    "Botões que ficam marcados: a forma de ver uma lista, o período de um relatório, o estilo do texto. Um ou vários, com o motivo do item bloqueado.",
  thumbnail: (
    <ButtonToggle
      label="Período do relatório"
      items={periodos.slice(0, 3)}
      defaultValue={["30"]}
      mandatory
    />
  ),
  thumbnailScale: 0.8,
  usage: {
    component: PeriodoDoUso,
    codeProps: { label: '"Período do relatório"', items: "periodos", defaultValue: '["30"]' },
    controls: [
      {
        prop: "variant",
        kind: "segment",
        options: ["outlined", "tonal", "text"],
        initial: "outlined",
      },
      {
        prop: "color",
        kind: "color",
        options: ["primary", "neutral", "success"],
        initial: "primary",
      },
      { prop: "density", kind: "segment", options: ["compact", "default", "comfortable"] },
      { prop: "mandatory", kind: "switch", initial: true },
      { prop: "multiple", kind: "switch" },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["ButtonToggle"],
  anatomy: {
    parts: buttonToggleParts,
    labels: {
      track: "Trilho que rola",
      item: "Item",
      indicator: "Marca deslizante",
      icon: "Ícone do item",
    },
    render: (classNames) => (
      // Largura menor que a dos itens: o trilho estoura, esmaece a ponta e se
      // distingue da moldura (o fundo tonal deixa o trilho recuado dentro dela).
      <div className="w-48 max-w-full">
        <ButtonToggle
          label="Período do relatório"
          variant="tonal"
          items={periodos.slice(0, 3)}
          defaultValue={["30"]}
          mandatory
          classNames={classNames}
        />
      </div>
    ),
  },
  guide: {
    props: [
      {
        title: "Variante",
        text: 'O padrão, <ApiDefault of="ButtonToggle.variant" />, junta os itens num fio só; `tonal` põe o marcado em relevo sobre um trilho, para a barra de filtros, e a marca desliza até o item escolhido (no movimento reduzido, troca de uma vez; `classNames.indicator` a estiliza); `text` deixa só os botões.',
        example: exampleRef("button-toggle-variantes", {
          "variantes.tsx": variantes,
          "periodos.ts": periodosSource,
        }),
      },
      {
        title: "Um, vários ou sempre um",
        text: "Sem `multiple`, marcar um desmarca o outro; com ele, cada item liga e desliga sozinho. `mandatory` não deixa desmarcar o último: o alinhamento sempre tem um valor. Para a escolha de um só, o helper `useSingleValue(valor, setValor)` devolve o `value` e o `onValueChange` prontos para espalhar na peça: o app guarda um valor simples, sem lista nem `valor[0]`.",
        example: exampleRef("button-toggle-formatacao", { "formatacao.tsx": formatacao }),
      },
      {
        title: "Só ícone por breakpoint",
        text: "`iconOnly={{ mobile: true }}` mostra só os ícones abaixo de 768px (`md`) e os rótulos acima; `itemProps` põe eventos e `data-*` no botão de cada item. O texto do `label` de cada item vira o nome acessível e a dica (com um nó no `label`, passe o `textValue`). A troca é por JS: no servidor vale a `base`, e os rótulos mudam na hidratação. Troque a largura na barra do quadro.",
        example: exampleRef(
          "button-toggle-status-por-breakpoint",
          { "status-por-breakpoint.tsx": statusPorBreakpoint },
          { layout: "app", height: "content", width: "mobile" },
        ),
      },
      {
        title: "Item desabilitado com motivo",
        text: 'Com texto em `disabled`, o item segue nas setas e mostra o motivo no mouse, no foco e no toque; a descrição acessível diz "Indisponível" e o motivo.',
        example: exampleRef("button-toggle-periodo-com-motivo", {
          "periodo-com-motivo.tsx": periodoComMotivo,
          "periodos.ts": periodosSource,
        }),
      },
      {
        title: "Quando os itens não cabem",
        text: "O grupo nunca corta um item em silêncio: sem largura, ele rola na horizontal e esmaece a ponta que esconde itens (`data-scroll-start` e `data-scroll-end`). O item marcado entra à vista ao abrir. Veja no Celular.",
        example: exampleRef(
          "button-toggle-forma-de-entrega",
          { "forma-de-entrega.tsx": formaDeEntrega },
          "wide",
        ),
      },
    ],
    events: [
      {
        title: "onValueChange",
        text: "Recebe a lista dos valores marcados (com um só, a lista de um). Com `value`, a tela guarda o período e troca o total:",
        example: exampleRef("button-toggle-faturamento-por-periodo", {
          "faturamento-por-periodo.tsx": faturamentoPorPeriodo,
          "periodos.ts": periodosSource,
        }),
      },
    ],
    examples: [
      {
        title: "Alternar a visualização",
        text: "Com `mandatory` e `iconOnly`, troca entre lista e cartões; cada item tem a dica com o rótulo. A `List` troca o `layout`; em cartões, `columns` dá duas colunas a partir de 640px de lista (`sm`).",
        example: exampleRef(
          "button-toggle-alternar-visualizacao",
          { "alternar-visualizacao.tsx": alternarVisualizacao, "entregas.ts": entregas },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Entra no grupo pelo item marcado e sai dele." },
      { keys: ["←", "→"], action: "Passa de item em item, inclusive o bloqueado com motivo." },
      { keys: ["Enter", "Espaço"], action: "Marca ou desmarca o item em foco." },
    ],
    notes: [
      "O grupo tem o papel `group` com o nome do `label`; cada item é um botão com `aria-pressed`.",
      "Só ícone, o `label` do item é o nome acessível e a dica; o ícone vai com `aria-hidden`.",
      "O item com motivo não usa `aria-disabled` (o grupo o pularia): o motivo é a descrição acessível.",
      "No celular, cada item tem 44px de altura (alvo de toque).",
    ],
  },
  related: ["ChipGroup", "Tabs", "Button"],
  whenToUse:
    "Use para escolher entre poucas opções que mudam a tela na hora e ficam marcadas.\n\n- Para filtros em quantidade, que quebram de linha, use o **ChipGroup**.\n- Para seções de conteúdo diferentes, use as **Tabs**.\n- Para uma escolha dentro de um formulário, use os campos de escolha.",
});
