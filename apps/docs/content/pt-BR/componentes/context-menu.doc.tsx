import { ContextMenu, type ContextMenuProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { acoesDoPedido } from "../../../examples/context-menu/acoes";
import acoes from "../../../examples/context-menu/acoes.tsx?raw";
import arquivos from "../../../examples/context-menu/arquivos.example.tsx?raw";
import desabilitado from "../../../examples/context-menu/desabilitado.example.tsx?raw";
import linhasDePedido from "../../../examples/context-menu/linhas-de-pedido.example.tsx?raw";

// O Uso desenha a área de um pedido; o código traz as props fixas e as dos controles.
function AreaDoUso(props: Omit<ContextMenuProps, "actions" | "children">) {
  return (
    <ContextMenu {...props} actions={acoesDoPedido("PED-1042", false)}>
      <div
        tabIndex={0}
        className="w-full max-w-sm rounded-lg border border-dashed border-border bg-card p-6 text-center focus-visible:focus-outline"
      >
        <p className="m-0 font-semibold tabular-nums">PED-1042 · Padaria Estrela</p>
        <p className="m-0 text-meta text-muted-foreground">
          Clique com o botão direito ou toque e segure aqui.
        </p>
      </div>
    </ContextMenu>
  );
}

export default defineComponentDoc({
  name: "ContextMenu",
  slug: "context-menu",
  category: "contencao",
  summary:
    "As ações de uma área pelo clique direito ou pelo toque longo, com as mesmas `ActionConfig` do `ActionMenu`. É atalho: as ações seguem à vista.",
  thumbnail: (
    <div className="w-72 rounded-lg border border-dashed border-border bg-card p-5 text-center">
      <p className="m-0 font-semibold tabular-nums">PED-1042 · Padaria Estrela</p>
      <p className="m-0 text-meta text-muted-foreground">Clique com o botão direito</p>
    </div>
  ),
  thumbnailScale: 0.8,
  usage: {
    component: AreaDoUso,
    // `children` é obrigatória: a área que abre o menu (o código mostra a versão mínima da que o preview desenha).
    children: "<div tabIndex={0}>PED-1042 · Padaria Estrela</div>",
    codeProps: { actions: "acoesDoPedido" },
    controls: [{ prop: "disabled", kind: "switch" }],
  },
  api: ["ContextMenu"],
  guide: {
    props: [
      {
        title: "Atalho do menu à vista",
        text: "O clique direito não se descobre e o leitor de tela não sabe que há menu: a linha mantém o `ActionMenu` com as mesmas ações, e a área fica sem `tabIndex`, para não somar duas paradas de Tab por linha.",
        example: exampleRef(
          "context-menu-linhas-de-pedido",
          { "linhas-de-pedido.tsx": linhasDePedido, "acoes.tsx": acoes },
          "wide",
        ),
      },
      {
        title: "Área focável",
        text: "Sem menu à vista, deixe a área focável (`tabIndex={0}`): Shift+F10 e a tecla de menu abrem o menu no Windows e no Linux. O `children` precisa ser um elemento DOM, ou um componente que repasse props e ref.",
        example: exampleRef(
          "context-menu-arquivos",
          { "arquivos.tsx": arquivos, "acoes.tsx": acoes },
          "wide",
        ),
      },
      {
        title: "Desabilitado",
        text: "Com `disabled`, o clique direito volta a abrir o menu do navegador. Sem ação visível, o menu também não abre. As ações e o `itemProps` são os mesmos do `ActionMenu`.",
        example: exampleRef("context-menu-desabilitado", {
          "desabilitado.tsx": desabilitado,
          "acoes.tsx": acoes,
        }),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      {
        keys: ["Shift+F10", "Menu"],
        action: "Na área focada, abre o menu (Windows e Linux).",
      },
      { keys: ["↑", "↓"], action: "Passa de item em item." },
      { keys: ["Enter"], action: "Roda a ação (ou abre a confirmação)." },
      { keys: ["Esc"], action: "Fecha o menu." },
    ],
    notes: [
      "No macOS e no leitor de tela, o caminho é um `ActionMenu` à vista com as mesmas ações.",
      "No toque, o menu abre ao segurar o dedo na área.",
      "O motivo do item bloqueado é a descrição acessível dele.",
    ],
  },
  related: ["ActionMenu", "ActionBar"],
  whenToUse:
    "Use como atalho em listas e grades de registros, onde o clique direito poupa uma ida ao menu.\n\n- Nunca como o único caminho para uma ação: deixe-a à vista num **ActionMenu** ou num **Button**.",
});
