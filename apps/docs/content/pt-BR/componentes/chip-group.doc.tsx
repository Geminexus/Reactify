import { ChipGroup, chipGroupParts, type ChipGroupProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import amostraDeCor from "../../../examples/chip-group/amostra-de-cor.example.tsx?raw";
import categorias from "../../../examples/chip-group/categorias.example.tsx?raw";
import filtroDeStatus from "../../../examples/chip-group/filtro-de-status.example.tsx?raw";
import listaFiltrada from "../../../examples/chip-group/lista-filtrada.example.tsx?raw";
import { statusDoPedido } from "../../../examples/chip-group/pedidos";
import pedidos from "../../../examples/chip-group/pedidos.ts?raw";
import tamanho from "../../../examples/chip-group/tamanho.example.tsx?raw";

// O Uso desenha os status do pedido; o código traz as props fixas e as dos controles.
function StatusDoUso(props: Omit<ChipGroupProps, "label" | "items">) {
  return (
    <ChipGroup
      {...props}
      label="Status do pedido"
      items={statusDoPedido}
      defaultValue={["separacao"]}
      className="max-w-md"
    />
  );
}

export default defineComponentDoc({
  name: "ChipGroup",
  slug: "chip-group",
  category: "selecao",
  summary:
    "Chips que marcam: filtros de status, categorias, tamanhos. Um ou vários, com o ✓ no filtro, e quebram de linha quando não cabem.",
  thumbnail: (
    <ChipGroup
      label="Status do pedido"
      items={statusDoPedido.slice(1, 4)}
      defaultValue={["separacao", "transito"]}
      multiple
      filter
    />
  ),
  thumbnailScale: 0.6,
  usage: {
    component: StatusDoUso,
    codeProps: {
      label: '"Status do pedido"',
      items: "statusDoPedido",
      defaultValue: '["separacao"]',
    },
    controls: [
      { prop: "filter", kind: "switch", initial: true },
      { prop: "multiple", kind: "switch", initial: true },
      { prop: "mandatory", kind: "switch" },
      { prop: "variant", kind: "segment", options: ["outlined", "tonal", "text"] },
      {
        prop: "color",
        kind: "color",
        options: ["primary", "neutral", "success"],
        initial: "primary",
      },
      { prop: "density", kind: "segment", options: ["compact", "default", "comfortable"] },
      { prop: "size", kind: "segment", options: ["md", "lg"], initial: "md" },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["ChipGroup"],
  anatomy: {
    parts: chipGroupParts,
    labels: { chip: "Chip" },
    render: (classNames) => (
      <ChipGroup
        label="Status do pedido"
        items={statusDoPedido.slice(1, 4)}
        defaultValue={["transito"]}
        multiple
        filter
        classNames={classNames}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Filtro com vários",
        text: "Com `filter`, o chip marcado ganha o ✓ antes do rótulo; com `multiple`, cada chip liga e desliga sozinho. O marcado fica `tonal` no `color`; o solto, no `variant`, em neutro.",
        example: exampleRef("chip-group-filtro-de-status", {
          "filtro-de-status.tsx": filtroDeStatus,
          "pedidos.ts": pedidos,
        }),
      },
      {
        title: "Um por vez, com motivo",
        text: "Sem `multiple`, marcar um desmarca o outro; `mandatory` não deixa desmarcar o último. Para a escolha de um só, o helper `useSingleValue(valor, setValor)` devolve o `value` e o `onValueChange` prontos para espalhar: o app guarda um valor simples, sem lista. O chip com texto em `disabled` segue nas setas e mostra o motivo no mouse, no foco e no toque.",
        example: exampleRef("chip-group-tamanho", { "tamanho.tsx": tamanho }),
      },
      {
        title: "Muitos chips",
        text: "Os chips quebram de linha quando não cabem, em qualquer largura: nenhum fica escondido nem cortado. O `label` aceita nó (um contador ao lado do nome) com `textValue` como nome acessível; `itemProps` põe eventos e `data-*` em cada botão e `slotProps.chip` ajusta o `Chip` de dentro.",
        example: exampleRef("chip-group-categorias", { "categorias.tsx": categorias }),
      },
      {
        title: "Amostra de cor",
        text: "O `color` do item desenha um ponto na cor exata antes do rótulo: o sólido do tom ou a cor livre. `slots.chip` troca o chip inteiro: com `renderDefault`, embrulha o do kit; sem ele, o desenho do app espalha as `props` do botão e segue marcando, com as setas e o nome do chip.",
        example: exampleRef("chip-group-amostra-de-cor", { "amostra-de-cor.tsx": amostraDeCor }),
      },
    ],
    examples: [
      {
        title: "Filtrar os pedidos",
        text: "O `onValueChange` recebe a lista dos valores marcados. Com `value`, a tela guarda os status e filtra a `List`; sem nenhum marcado, mostra todos os pedidos.",
        example: exampleRef(
          "chip-group-lista-filtrada",
          { "lista-filtrada.tsx": listaFiltrada, "pedidos.ts": pedidos },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Entra no grupo e sai dele: uma parada só." },
      { keys: ["←", "→"], action: "Passa de chip em chip, inclusive o bloqueado com motivo." },
      { keys: ["Enter", "Espaço"], action: "Marca ou desmarca o chip em foco." },
    ],
    notes: [
      "O grupo tem o papel `group` com o nome do `label`; cada chip é um botão com `aria-pressed`.",
      "O ✓ do filtro é decorativo: o estado sai do `aria-pressed`.",
      "O motivo do chip bloqueado é a descrição acessível.",
    ],
  },
  related: ["ButtonToggle", "TableFilters"],
  whenToUse:
    "Use para filtrar uma lista por categorias ou para escolher entre opções curtas que podem ser muitas.\n\n- Para poucas opções que trocam a forma de ver a tela, use o **ButtonToggle**.\n- Para os filtros de uma tabela, com busca e campos, use o **TableFilters**.",
});
