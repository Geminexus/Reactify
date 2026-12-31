import { Fab, fabParts, type ActionConfig, type FabProps } from "@geminexus/reactify";
import { PackageIcon, PlusIcon, UserPlusIcon } from "lucide-react";
import type { ReactNode } from "react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import arrastavel from "../../../examples/fab/arrastavel.example.tsx?raw";
import comRotulo from "../../../examples/fab/com-rotulo.example.tsx?raw";
import naCasca from "../../../examples/fab/na-casca.example.tsx?raw";
import novoPedido from "../../../examples/fab/novo-pedido.example.tsx?raw";
import painel from "../../../examples/fab/painel.tsx?raw";
import pilha from "../../../examples/fab/pilha.example.tsx?raw";

const acoes: ActionConfig[] = [
  { id: "pedido", label: "Novo pedido", icon: <PackageIcon aria-hidden />, onSelect: () => {} },
  { id: "cliente", label: "Novo cliente", icon: <UserPlusIcon aria-hidden />, onSelect: () => {} },
];

// O quadro em que o botão flutua nesta página: ele se prende ao quadro.
function Quadro({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-border bg-background ${className ?? "h-48 w-64"}`}
    >
      <div aria-hidden className="flex flex-col gap-3 p-4">
        <div className="h-3 w-2/3 rounded-full bg-muted" />
        <div className="h-3 w-1/2 rounded-full bg-muted" />
        <div className="h-3 w-3/5 rounded-full bg-muted" />
      </div>
      {children}
    </div>
  );
}

// O botão do quadro de Uso: preso ao quadro, os controles mudam o resto.
function FabDoUso(props: Omit<FabProps, "icon" | "label" | "anchor">) {
  return (
    <Quadro>
      <Fab {...props} anchor="container" icon={<PlusIcon aria-hidden />} label="Novo pedido" />
    </Quadro>
  );
}

export default defineComponentDoc({
  name: "Fab",
  slug: "fab",
  category: "contencao",
  summary:
    "O botão de ação flutuante: a ação principal da tela presa a um canto, sozinha ou abrindo uma pilha de ações.",
  thumbnail: (
    <Quadro className="h-40 w-56">
      <Fab anchor="container" icon={<PlusIcon aria-hidden />} label="Novo pedido" />
    </Quadro>
  ),
  usage: {
    component: FabDoUso,
    codeProps: { icon: "{<PlusIcon aria-hidden />}", label: '"Novo pedido"', onClick: "{create}" },
    controls: [
      { prop: "extended", kind: "switch" },
      {
        prop: "position",
        kind: "segment",
        options: ["bottom-end", "bottom-start", "bottom-center"],
      },
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"], initial: "md" },
      {
        prop: "color",
        kind: "color",
        options: ["primary", "neutral", "success"],
        initial: "primary",
      },
    ],
  },
  api: ["Fab"],
  anatomy: {
    parts: fabParts,
    labels: {
      root: "Raiz (a camada que posiciona)",
      button: "Botão",
      backdrop: "Véu atrás da pilha",
      menu: "Pilha de ações",
      item: "Ação",
      icon: "Ícone da ação",
      reason: "Motivo da ação desabilitada",
    },
    render: (classNames) => (
      <Quadro className="h-64 w-72">
        <Fab
          anchor="container"
          classNames={classNames}
          icon={<PlusIcon aria-hidden />}
          label="Criar"
          actions={acoes}
        />
      </Quadro>
    ),
  },
  guide: {
    props: [
      {
        title: "A ação principal",
        text: '`icon` e `label` são obrigatórios: o `label` é o nome do botão para o leitor de tela mesmo quando não aparece. `onClick` roda a ação; com `href`, o botão vira link pelo `linkRenderer`. O padrão prende o botão à janela (`anchor="viewport"`); `anchor="container"` o prende ao ancestral posicionado mais próximo, como neste painel. Deixe uma folga no pé da lista para o último item aparecer acima do botão.',
        example: exampleRef("fab-novo-pedido", {
          "novo-pedido.tsx": novoPedido,
          "painel.tsx": painel,
        }),
      },
      {
        title: "Com rótulo, posição e tamanho",
        text: '`extended` mostra o rótulo ao lado do ícone e aceita valor por breakpoint (`{ base: false, md: true }`: só o ícone no celular, o rótulo a partir de `md`). `position` é <ApiValues of="Fab.position" /> (padrão <ApiDefault of="Fab.position" />). `size` é <ApiValues of="Fab.size" />: 40px, 56px e 64px. `color` é um tom do kit ou uma cor CSS; o botão é sempre cheio, para ler sobre qualquer conteúdo.',
        example: exampleRef("fab-com-rotulo", {
          "com-rotulo.tsx": comRotulo,
          "painel.tsx": painel,
        }),
      },
      {
        title: "Pilha de ações",
        text: "Com `actions`, o botão abre uma pilha acima dele, e o ícone vira o de fechar (`openIcon` troca). Cada ação é um `ActionConfig`, o mesmo formato do `ActionMenu`: `onSelect` ou `href`, `disabled` com o motivo em texto, `destructive`, `confirm` e `dialog`. `backdrop` põe um véu atrás, para as ações lerem sobre qualquer conteúdo. A pilha é um menu: setas, Esc e clique fora funcionam; `open` e `onOpenChange` a controlam de fora.",
        example: exampleRef("fab-pilha", { "pilha.tsx": pilha, "painel.tsx": painel }),
      },
      {
        title: "Arrastável",
        text: "`draggable` deixa a pessoa tirar o botão da frente: ele vai com o ponteiro, sem sair da área livre, e encaixa na borda lateral mais próxima, na altura em que foi solto. O toque curto segue acionando, e a pilha abre do lado em que o botão está. `storageKey` guarda a posição no aparelho.",
        example: exampleRef("fab-arrastavel", {
          "arrastavel.tsx": arrastavel,
          "painel.tsx": painel,
        }),
      },
    ],
    examples: [
      {
        title: "Na casca, acima da BottomNav",
        text: "Preso à janela, o botão soma ao respiro o que a casca prende em cada borda: fica acima da `BottomNav` e da área segura do aparelho, sem conta no app. O quadro abre na largura Celular.",
        example: exampleRef(
          "fab-na-casca",
          { "na-casca.tsx": naCasca, "painel.tsx": painel },
          { layout: "app", width: "mobile" },
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Chega ao botão, na ordem em que ele está no código." },
      { keys: ["Enter", "Espaço"], action: "Aciona; com `actions`, abre a pilha." },
      { keys: ["↑", "↓"], action: "Na pilha aberta, andam pelas ações." },
      { keys: ["Home", "End"], action: "Vão à primeira e à última ação." },
      { keys: ["Esc"], action: "Fecha a pilha e devolve o foco ao botão." },
    ],
    notes: [
      "O `label` é o nome acessível, com ou sem `extended`. Sem ele, o kit avisa em dev.",
      'Com `actions`, o botão diz que abre um menu (`aria-haspopup="menu"`, `aria-expanded`) e cada ação é um `menuitem`; a desabilitada com motivo segue focável e o motivo entra no nome dela.',
      "O botão `sm` tem 40px e ganha 44px de área de toque; as ações da pilha têm 48px de altura.",
      "A pilha entra em 220ms e sai em 150ms; aberta pelo teclado, troca direto. Com movimento reduzido, nada anima, nem o encaixe do botão arrastado.",
      "Arrastar é só conveniência: nenhuma ação depende disso, e o teclado alcança o botão onde ele estiver. Para um lado fixo, use `position`.",
      "O botão fica por cima do conteúdo: ponha-o no fim da tela no código, para o Tab chegar nele depois do conteúdo.",
    ],
  },
  related: ["Button", "ActionMenu", "ActionBar", "BottomNav", "AppShell"],
  whenToUse:
    "Use para a ação principal de uma tela que rola, sobretudo no celular: criar um pedido, escrever uma mensagem, ditar.\n\n- Uma tela tem um só. Para várias ações de mesmo peso, use a **ActionBar**; para as ações de um registro, o **ActionMenu**.\n- Na mesa, a ação principal costuma caber no cabeçalho da página (**PageHeader**): o botão flutuante é para quando ela precisa ficar ao alcance durante a rolagem.\n- A pilha é para duas a cinco ações de criar da mesma família. Mais que isso pede uma tela ou um menu.",
});
