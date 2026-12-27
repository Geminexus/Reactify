import { ActionMenu, Button, type ActionMenuProps } from "@geminexus/reactify";
import { ChevronDownIcon, DownloadIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import acaoAssincrona from "../../../examples/action-menu/acao-assincrona.example.tsx?raw";
import { acoesDoPedido } from "../../../examples/action-menu/acoes-do-pedido";
import acoesDoPedidoSource from "../../../examples/action-menu/acoes-do-pedido.tsx?raw";
import exportar from "../../../examples/action-menu/exportar.example.tsx?raw";
import faturas from "../../../examples/action-menu/faturas.ts?raw";
import links from "../../../examples/action-menu/links.example.tsx?raw";
import menuPorLinha from "../../../examples/action-menu/menu-por-linha.example.tsx?raw";
import motivoEOculta from "../../../examples/action-menu/motivo-e-oculta.example.tsx?raw";

// O Uso desenha as ações do pedido; o código traz as props fixas e as dos controles.
function MenuDoUso(props: Omit<ActionMenuProps, "actions" | "label">) {
  return <ActionMenu {...props} label="Ações do pedido PED-1042" actions={acoesDoPedido} />;
}

export default defineComponentDoc({
  name: "ActionMenu",
  slug: "action-menu",
  category: "contencao",
  summary:
    "As ações de uma linha ou de um cartão atrás das reticências (ou de um botão seu). Diz por que a ação está bloqueada e confirma antes de destruir.",
  thumbnail: (
    <div className="flex items-center gap-3">
      <ActionMenu label="Ações do pedido PED-1042" actions={acoesDoPedido} />
      <Button
        prependIcon={<DownloadIcon aria-hidden />}
        appendIcon={<ChevronDownIcon aria-hidden />}
      >
        Exportar
      </Button>
    </div>
  ),
  thumbnailScale: 0.9,
  usage: {
    component: MenuDoUso,
    codeProps: { label: '"Ações do pedido PED-1042"', actions: "acoesDoPedido" },
    controls: [
      {
        prop: "variant",
        kind: "segment",
        options: ["text", "outlined", "tonal", "plain"],
      },
      {
        prop: "rounded",
        kind: "segment",
        options: ["sm", "md", "full"],
      },
      {
        prop: "disabled",
        kind: "switch",
        label: "disabled (motivo)",
        on: {
          value: "O pedido está bloqueado para edição.",
          code: '"O pedido está bloqueado para edição."',
        },
      },
    ],
  },
  api: ["ActionMenu"],
  guide: {
    props: [
      {
        title: "Motivo, ação oculta e destrutiva",
        text: "Com texto em `disabled`, o motivo aparece abaixo do rótulo; `show: false` tira a ação do menu (sem permissão, sem sentido no contexto). A `destructive` vai para o fim, separada, e com `confirm` pergunta antes de rodar. Com `dialog` (as props do `Dialog`), o item abre o diálogo do kit depois de o menu fechar, sem estado no app. O `label` aceita nó (um selo ao lado do verbo) com `textValue`, o texto que o botão de confirmar repete; `itemProps` põe eventos e `data-*` em cada item.",
        example: exampleRef("action-menu-motivo-e-oculta", {
          "motivo-e-oculta.tsx": motivoEOculta,
          "acoes-do-pedido.tsx": acoesDoPedidoSource,
        }),
      },
      {
        title: "Ativador próprio",
        text: "`trigger` troca as reticências por um elemento seu, que precisa desenhar um `<button>`: aqui, o `Button` com texto. Com nome visível, o `label` fica de fora.",
        example: exampleRef("action-menu-exportar", { "exportar.tsx": exportar }),
      },
      {
        title: "Ação que navega",
        text: "Com `href`, o item vira o link do app (o `linkRenderer` do `KitProvider`), com o papel de link: dá para abrir em nova aba e ver o destino. Link não pede confirmação.",
        example: exampleRef("action-menu-links", { "links.tsx": links }),
      },
      {
        title: "Ação assíncrona",
        text: "O `onSelect` que devolve uma promessa deixa o item em andamento sozinho, sem `useState` no app: o menu fecha, e quem o reabre antes do fim vê a ação ocupada, com o indicador no lugar do ícone. `successMessage` avisa o fim bom; se a promessa rejeitar, o kit avisa o erro com o `errorMessage` da ação, senão com o detalhe do erro (`detail`), senão com o texto genérico. Arquive e reabra o menu; depois reenvie.",
        example: exampleRef("action-menu-acao-assincrona", {
          "acao-assincrona.tsx": acaoAssincrona,
        }),
      },
    ],
    examples: [
      {
        title: "Menu por linha",
        text: "Cada fatura com o próprio menu e o número no `label`, para o leitor de tela distinguir as linhas. A fatura paga diz por que não se reenvia nem se exclui.",
        example: exampleRef(
          "action-menu-menu-por-linha",
          { "menu-por-linha.tsx": menuPorLinha, "faturas.ts": faturas },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Enter", "Espaço"], action: "No ativador, abre o menu." },
      { keys: ["↑", "↓"], action: "Passa de item em item, inclusive o bloqueado com motivo." },
      { keys: ["Enter"], action: "Roda a ação (ou abre a confirmação)." },
      { keys: ["Esc"], action: "Fecha o menu e devolve o foco ao ativador." },
    ],
    notes: [
      'O botão de reticências tem o nome do `label` (sem ele, "Mais ações"). Dê o nome da linha a cada um: "Ações da fatura 2026-0411".',
      "O ativador tem o papel e o estado de menu; cada ação é um `menuitem`.",
      "O motivo do item bloqueado é a descrição acessível dele.",
      "A destrutiva sem ícone ganha o de alerta: o tom nunca é o único sinal.",
    ],
  },
  related: ["ActionBar", "ContextMenu", "Button"],
  whenToUse:
    "Use para as ações de uma linha, de um cartão ou de um registro que não cabem à vista.\n\n- Para a ação principal de uma área, deixe-a à vista num **Button** ou na **ActionBar**.\n- Para o mesmo menu pelo clique direito, some o **ContextMenu**.",
});
