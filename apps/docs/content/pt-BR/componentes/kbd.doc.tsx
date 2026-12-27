import { Kbd, kbdParts } from "@geminexus/reactify";
import { SearchIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import atalhosFonte from "../../../examples/kbd/atalhos.ts?raw";
import atalhos from "../../../examples/kbd/atalhos.example.tsx?raw";
import atalhosDaTela from "../../../examples/kbd/atalhos-da-tela.example.tsx?raw";
import dicaNasAcoes from "../../../examples/kbd/dica-nas-acoes.example.tsx?raw";
import opcoesDoAtalho from "../../../examples/kbd/opcoes-do-atalho.example.tsx?raw";
import tamanhoESeparador from "../../../examples/kbd/tamanho-e-separador.example.tsx?raw";
import teclaAMao from "../../../examples/kbd/tecla-a-mao.example.tsx?raw";
import useShortcutExample from "../../../examples/kbd/use-shortcut.example.tsx?raw";

export default defineComponentDoc({
  name: "Kbd",
  slug: "kbd",
  category: "dados",
  summary:
    "Tecla ou atalho de teclado como a pessoa o vê no teclado dela: ⌘K no Mac, Ctrl K no resto. O mesmo texto liga o atalho à ação, com o `useShortcut`.",
  thumbnail: (
    <div className="flex w-64 items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-ui text-muted-foreground">
      <SearchIcon aria-hidden className="size-4" />
      <span className="flex-1">Buscar pedido</span>
      <Kbd keys="mod+k" />
    </div>
  ),
  thumbnailScale: 0.9,
  usage: {
    component: Kbd,
    controls: [
      {
        prop: "keys",
        kind: "segment",
        options: ["mod+k", "mod+shift+p", "alt+up", "shift+?", "escape"],
        initial: "mod+k",
      },
      { prop: "size", kind: "segment", options: ["md", "sm"] },
      { prop: "separator", kind: "switch", on: { value: "+", code: '"+"' } },
    ],
  },
  api: ["Kbd"],
  anatomy: {
    parts: kbdParts,
    labels: {
      root: "Raiz (o atalho inteiro)",
      key: "Tecla",
      separator: "Separador",
    },
    render: (classNames) => <Kbd keys="mod+shift+p" separator="+" classNames={classNames} />,
  },
  guide: {
    props: [
      {
        title: "Atalho que se adapta ao sistema",
        text: "`keys` recebe o atalho em texto, com as partes separadas por `+`: os modificadores `mod`, `ctrl`, `meta`, `alt` e `shift` e, por último, a tecla. `mod` aparece como ⌘ no Mac e Ctrl no resto; no Mac, os outros modificadores também viram símbolo (⌥, ⇧). Setas, Enter e Backspace saem como símbolo em qualquer sistema.",
        example: exampleRef("kbd-atalhos", {
          "atalhos.tsx": atalhos,
          "atalhos.ts": atalhosFonte,
        }),
      },
      {
        title: "Tecla escrita à mão",
        text: "Com `children`, a peça desenha o texto como veio, sem adaptar: serve à tecla solta no meio de uma frase (`F2`, `Tab`). Passe `keys` ou `children`, não os dois.",
        example: exampleRef("kbd-tecla-a-mao", { "tecla-a-mao.tsx": teclaAMao }),
      },
      {
        title: "Tamanho e separador",
        text: '`size` é <ApiValues of="Kbd.size" /> (padrão <ApiDefault of="Kbd.size" />); o menor cabe na linha de um menu, no fim de um campo e ao lado de um texto pequeno. `separator` põe um nó entre as teclas (um “+”), fora do leitor de tela; sem ele, só o espaço.',
        example: exampleRef("kbd-tamanho-e-separador", {
          "tamanho-e-separador.tsx": tamanhoESeparador,
        }),
      },

      {
        title: "Ligar o atalho à ação: useShortcut",
        text: "O `Kbd` só mostra. Quem liga a tecla à ação é o `useShortcut(atalho, ação)`, com o mesmo texto, enquanto o componente está montado. A tecla solta (`/`) não dispara com o foco num campo de texto; o atalho com `mod`, `ctrl`, `meta` ou `alt` dispara. Clique no quadro antes de testar: o teclado vai para onde está o foco.",
        example: exampleRef(
          "kbd-use-shortcut",
          { "use-shortcut.tsx": useShortcutExample },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Vários atalhos e as opções",
        text: "O primeiro argumento aceita uma lista: vários atalhos para a mesma ação. O terceiro traz as opções: `enabled` desliga sem tirar o hook, `allowInInput` troca a regra do campo de texto e `preventDefault` (ligado por padrão) cancela a ação do navegador, como o Salvar página do `mod+s`.",
        example: exampleRef("kbd-opcoes-do-atalho", { "opcoes-do-atalho.tsx": opcoesDoAtalho }),
      },
    ],
    examples: [
      {
        title: "Os atalhos da tela num diálogo",
        text: "`shift+?` abre a lista dos atalhos, numa `DescriptionList`: a ação no rótulo e o `Kbd` no valor. A lista sai dos mesmos dados que ligam os atalhos, e o botão ao lado abre o mesmo diálogo para quem não conhece o atalho.",
        example: exampleRef(
          "kbd-atalhos-da-tela",
          { "atalhos-da-tela.tsx": atalhosDaTela, "atalhos.ts": atalhosFonte },
          { layout: "app", height: "content" },
        ),
      },
      {
        title: "Dica de atalho nas ações",
        text: "No fim de cada ação, o atalho no tamanho pequeno ensina o caminho mais curto a quem usa o mouse, sem disputar com o rótulo.",
        example: exampleRef("kbd-dica-nas-acoes", { "dica-nas-acoes.tsx": dicaNasAcoes }),
      },
    ],
  },
  a11y: {
    notes: [
      "A peça é um `<kbd>`; com `keys`, cada tecla é um `<kbd>` dentro do `<kbd>` do atalho, como o HTML pede.",
      "A tecla que aparece como símbolo (⌘, ⇧, ↵, as setas) leva o nome por extenso para o leitor de tela; o `separator` fica fora dele.",
      "No servidor e antes de hidratar, `mod` aparece como Ctrl; no Mac, troca para ⌘ no navegador.",
      "Atalho é caminho a mais, nunca o único: toda ação com atalho tem também um botão ou um item de menu.",
      "Com o `useShortcut`, a tecla solta não dispara enquanto a pessoa digita num campo, e a tecla segurada não repete a ação. Evite tomar os atalhos do navegador e do leitor de tela.",
    ],
  },
  agent: {
    extras: [
      {
        name: "useShortcut",
        text: 'Liga um atalho de teclado da página a uma ação, enquanto o componente está montado: `useShortcut(atalho, ação, opções)`. O atalho é texto (`"mod+k"`, `"/"`, `"shift+?"`, `"escape"`) ou uma lista deles; `mod` é ⌘ no Mac e Ctrl no resto. Tecla solta não dispara com o foco num campo de texto. Opções: `enabled`, `allowInInput` e `preventDefault`. Mostre o atalho com `<Kbd keys="…" />`, com o mesmo texto.',
        usage:
          'useShortcut("mod+k", () => setPaletteOpen(true));\nuseShortcut("/", () => searchRef.current?.focus());',
      },
      {
        name: "shortcutKeys",
        text: "As teclas de um atalho como a pessoa as vê, para desenhar fora do `Kbd`: uma lista de `{ label, spoken? }` (`spoken` é o nome por extenso do símbolo). O segundo argumento diz se o aparelho é da Apple; sem ele, vale o `isApplePlatform()`, que no servidor é `false`.",
        usage:
          'shortcutKeys("mod+shift+p", true).map((key) => key.label); // ["⌘", "⇧", "P"]\nshortcutKeys("mod+shift+p", false).map((key) => key.label); // ["Ctrl", "Shift", "P"]',
      },
    ],
  },
  related: ["CommandPalette", "Tooltip", "ActionMenu"],
  whenToUse:
    "Use para mostrar uma tecla ou um atalho: no fim de um item de menu, numa dica, num campo de busca, na lista de atalhos da tela.\n\n- Para ligar o atalho à ação, use o `useShortcut`, com o mesmo texto.\n- Para a busca de comandos com atalho, use a **CommandPalette**.\n- Para código e identificadores, use o **CodeBlock** ou `<code>`: o `Kbd` é só para teclas.\n- Não crie atalho para ação rara nem para a que destrói sem confirmar.",
});
