import {
  Menubar,
  menubarParts,
  type MenubarMenuConfig,
  type MenubarProps,
} from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import exibirEExportar from "../../../examples/menubar/exibir-e-exportar.example.tsx?raw";
import pedidos from "../../../examples/menubar/pedidos.example.tsx?raw";
import recolhida from "../../../examples/menubar/recolhida.example.tsx?raw";

const menus: MenubarMenuConfig[] = [
  {
    id: "arquivo",
    label: "Arquivo",
    actions: [
      { id: "novo", label: "Novo pedido", shortcut: "mod+n", onSelect: () => {} },
      { id: "imprimir", label: "Imprimir", shortcut: "mod+p", onSelect: () => {} },
      { type: "separator", id: "fio" },
      { id: "excluir", label: "Excluir pedido", destructive: true, onSelect: () => {} },
    ],
  },
  {
    id: "editar",
    label: "Editar",
    actions: [
      { id: "desfazer", label: "Desfazer", shortcut: "mod+z", onSelect: () => {} },
      { id: "refazer", label: "Refazer", shortcut: "shift+mod+z", onSelect: () => {} },
    ],
  },
  {
    id: "exibir",
    label: "Exibir",
    actions: [{ type: "checkbox", id: "lateral", label: "Barra lateral", defaultChecked: true }],
  },
];

// O Uso desenha a barra de uma tela de pedidos; os controles mudam o resto.
function BarraDoUso(props: Omit<MenubarProps, "menus">) {
  return <Menubar {...props} menus={menus} />;
}

export default defineComponentDoc({
  name: "Menubar",
  slug: "menubar",
  category: "navegacao",
  summary:
    "A barra de menus de um app (Arquivo, Editar, Exibir), descrita por dados: ações com atalho à vista, submenus e itens de ligar e desligar.",
  thumbnail: <Menubar collapsed={false} menus={menus} />,
  usage: {
    component: BarraDoUso,
    codeProps: { menus: "{menus}" },
    controls: [
      { prop: "collapsed", kind: "switch" },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["Menubar"],
  anatomy: {
    parts: menubarParts,
    labels: {
      root: "Raiz (a barra)",
      trigger: "Botão de cada menu",
      popup: "Caixa do menu aberto",
      item: "Item",
      icon: "Ícone do item",
      reason: "Motivo do item desabilitado",
      shortcut: "Atalho",
      separator: "Fio entre grupos",
    },
    render: (classNames) => <Menubar collapsed={false} classNames={classNames} menus={menus} />,
  },
  guide: {
    props: [
      {
        title: "Menus e ações",
        text: '`menus` é a lista dos menus, na ordem da barra: `id`, `label` e `actions`. Cada ação é um `ActionConfig`, o mesmo do `ActionMenu`: `onSelect` que devolve uma promessa deixa o item em andamento, `confirm` pergunta antes de rodar, `href` vira link pelo router do app e `disabled` em texto mostra o motivo. O `shortcut` mostra o atalho no fim da linha, no formato do `useShortcut` (`mod` vira ⌘ no macOS e Ctrl no resto); ele só mostra, quem liga a tecla é o app. O item `{ type: "separator" }` é o fio entre grupos. Aqui a ação `destructive` fica onde foi posta, só com o tom de erro.',
        example: exampleRef("menubar-pedidos", { "pedidos.tsx": pedidos }),
      },
      {
        title: "Ligar e desligar, e submenus",
        text: '`type: "checkbox"` é o item que liga e desliga uma opção (`checked` e `onCheckedChange`, ou `defaultChecked`): o menu segue aberto ao marcar. `type: "submenu"` abre outro menu ao lado, com `actions` na mesma forma.',
        example: exampleRef("menubar-exibir-e-exportar", {
          "exibir-e-exportar.tsx": exibirEExportar,
        }),
      },
      {
        title: "No celular",
        text: "`collapsed` recolhe a barra num botão só, com cada menu como submenu dele. O padrão é `{ mobile: true }`: abaixo do breakpoint de celular, o botão; acima, a barra. Aceita valor por breakpoint e segue o contêiner dentro de um painel. `collapsedLabel` troca o rótulo do botão.",
        example: exampleRef("menubar-recolhida", { "recolhida.tsx": recolhida }),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Uma parada só: entra na barra e sai dela." },
      { keys: ["←", "→"], action: "Andam entre os menus; com um aberto, abrem o vizinho." },
      { keys: ["↓", "Enter", "Espaço"], action: "Abrem o menu em foco." },
      { keys: ["↑", "↓"], action: "No menu aberto, andam pelos itens." },
      { keys: ["→", "←"], action: "No item de submenu, abrem e fecham o submenu." },
      { keys: ["Home", "End"], action: "Vão ao primeiro e ao último item." },
      { keys: ["Esc"], action: "Fecha o menu e devolve o foco ao botão dele." },
    ],
    notes: [
      'A barra tem `role="menubar"` e nome: o `label`, ou “Barra de menus” das mensagens.',
      "O atalho à vista fica fora do nome do item: o leitor de tela diz só a ação.",
      "O item de ligar e desligar é um `menuitemcheckbox`, com o estado em `aria-checked`.",
      "Recolhida, a barra é um botão que abre um menu; o nome dele é o rótulo à vista (`collapsedLabel`).",
    ],
  },
  related: ["ActionMenu", "ActionBar", "CommandPalette", "Kbd"],
  whenToUse:
    "Use numa tela de trabalho com muitos comandos, organizados como num programa de mesa: editor de documento, planilha, painel de operação.\n\n- Para as ações de um registro ou de uma linha, use o **ActionMenu**.\n- Para as poucas ações de uma tela, a **ActionBar** já recolhe as secundárias.\n- Para achar um comando pelo nome, a **CommandPalette**.\n- Para a navegação entre as áreas do app, a **Drawer** e a **AppBar**: a barra de menus roda comandos, não troca de página.",
});
