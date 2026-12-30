# Kbd

Tecla ou atalho de teclado como a pessoa o vê no teclado dela: ⌘K no Mac, Ctrl K no resto. O mesmo texto liga o atalho à ação, com o `useShortcut`.

```tsx
import { Kbd } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `keys` | `string` | — | O atalho, no mesmo texto do `useShortcut`: `"mod+k"`, `"shift+?"`, `"escape"`. `mod` aparece como ⌘ no Mac e Ctrl no resto. Alternativa a `children`. |
| `children` | `ReactNode` | — | O texto de uma tecla só, escrito à mão (`<Kbd>Esc</Kbd>`). Alternativa a `keys`. |
| `size` | `"sm" \| "md"` | `"md"` | O tamanho da tecla. Padrão: `"md"`. |
| `separator` | `ReactNode` | — | O que vai entre as teclas de `keys` (um "+", por exemplo). Padrão: nada, só o espaço. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<KbdPart>` | — | Classes por parte (`kbdParts`): `key` (cada tecla) e `separator`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `classNames.key`
- `classNames.separator`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KbdPart](https://geminexus.github.io/Reactify/api/tipos/KbdPart.md).

## Anatomia

- `className`: Raiz
- `classNames.key`: Tecla
- `classNames.separator`: Separador

## Guia

### Props

#### Atalho que se adapta ao sistema

`keys` recebe o atalho em texto, com as partes separadas por `+`: os modificadores `mod`, `ctrl`, `meta`, `alt` e `shift` e, por último, a tecla. `mod` aparece como ⌘ no Mac e Ctrl no resto; no Mac, os outros modificadores também viram símbolo (⌥, ⇧). Setas, Enter e Backspace saem como símbolo em qualquer sistema.

```tsx title="atalhos.tsx"
import { Kbd } from "@geminexus/reactify";

import { shortcuts } from "./atalhos";

function OrderShortcuts() {
  return (
    <ul className="flex w-full max-w-sm flex-col divide-y divide-border">
      {shortcuts.map((shortcut) => (
        <li key={shortcut.keys} className="flex items-center justify-between gap-4 py-2.5">
          <span className="text-ui">{shortcut.action}</span>
          {/* O mesmo texto do `useShortcut`: ⌘ no Mac, Ctrl no resto. */}
          <Kbd keys={shortcut.keys} />
        </li>
      ))}
    </ul>
  );
}
```

```ts title="atalhos.ts"
/** Os atalhos da tela de pedidos, no mesmo texto do `useShortcut` e do `Kbd`. */
export const shortcuts = [
  { keys: "/", action: "Buscar pedido" },
  { keys: "n", action: "Novo pedido" },
  { keys: "mod+k", action: "Abrir a paleta de comandos" },
  { keys: "mod+shift+p", action: "Imprimir a etiqueta" },
  { keys: "alt+up", action: "Subir o pedido na fila" },
  { keys: "mod+enter", action: "Enviar para a separação" },
  { keys: "shift+?", action: "Ver os atalhos" },
];
```

#### Tecla escrita à mão

Com `children`, a peça desenha o texto como veio, sem adaptar: serve à tecla solta no meio de uma frase (`F2`, `Tab`). Passe `keys` ou `children`, não os dois.

```tsx title="tecla-a-mao.tsx"
import { Kbd } from "@geminexus/reactify";

function HandWrittenKeys() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3 text-ui">
      <p>
        Pressione <Kbd>F2</Kbd> para renomear o produto e <Kbd>Esc</Kbd> para desistir da edição.
      </p>
      <p>
        Na tabela, <Kbd>Tab</Kbd> vai à próxima célula e <Kbd>Home</Kbd> volta à primeira coluna.
      </p>
    </div>
  );
}
```

#### Tamanho e separador

`size` é `"sm"`, `"md"` (padrão `"md"`); o menor cabe na linha de um menu, no fim de um campo e ao lado de um texto pequeno. `separator` põe um nó entre as teclas (um “+”), fora do leitor de tela; sem ele, só o espaço.

```tsx title="tamanho-e-separador.tsx"
import { Kbd } from "@geminexus/reactify";

function SizeAndSeparator() {
  return (
    <div className="grid w-full max-w-lg grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-6 text-ui">
      <div className="flex flex-col items-start gap-2">
        <span className="text-meta text-muted-foreground">Tamanho padrão</span>
        <Kbd keys="mod+shift+p" />
        <Kbd keys="mod+shift+p" separator="+" />
      </div>
      <div className="flex flex-col items-start gap-2">
        <span className="text-meta text-muted-foreground">Pequeno, para menu e dica</span>
        <Kbd keys="mod+shift+p" size="sm" />
        <Kbd keys="mod+shift+p" size="sm" separator="+" />
      </div>
    </div>
  );
}
```

#### Ligar o atalho à ação: useShortcut

O `Kbd` só mostra. Quem liga a tecla à ação é o `useShortcut(atalho, ação)`, com o mesmo texto, enquanto o componente está montado. A tecla solta (`/`) não dispara com o foco num campo de texto; o atalho com `mod`, `ctrl`, `meta` ou `alt` dispara. Clique no quadro antes de testar: o teclado vai para onde está o foco.

```tsx title="use-shortcut.tsx"
import { Button, Dialog, Kbd, TextField, useShortcut } from "@geminexus/reactify";
import { useRef, useState } from "react";

function OrderScreenShortcuts() {
  const searchRef = useRef<HTMLElement>(null);
  const [newOrderOpen, setNewOrderOpen] = useState(false);

  // Tecla solta: não dispara enquanto a pessoa digita num campo.
  useShortcut("/", () => searchRef.current?.focus());
  // Com `mod`, vale também com o foco num campo.
  useShortcut("mod+k", () => setNewOrderOpen(true));

  return (
    <div className="flex flex-col gap-4 p-6">
      <TextField
        ref={searchRef}
        label="Buscar pedido"
        placeholder="Número, cliente ou produto"
        // A dica do atalho fica à vista, no fim do campo.
        slots={{ appendInner: <Kbd keys="/" size="sm" /> }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="flat" color="primary" onClick={() => setNewOrderOpen(true)}>
          Novo pedido
        </Button>
        <span className="flex items-center gap-2 text-meta text-muted-foreground">
          ou pressione <Kbd keys="mod+k" size="sm" />
        </span>
      </div>
      <Dialog
        open={newOrderOpen}
        onOpenChange={setNewOrderOpen}
        title="Novo pedido"
        description="O pedido entra na fila de separação assim que for salvo."
        actions={({ close }) => (
          <>
            <Button onClick={close}>Cancelar</Button>
            <Button variant="flat" color="primary" onClick={close}>
              Criar pedido
            </Button>
          </>
        )}
      >
        <TextField label="Cliente" placeholder="Mercado Bom Preço" />
      </Dialog>
    </div>
  );
}
```

#### Vários atalhos e as opções

O primeiro argumento aceita uma lista: vários atalhos para a mesma ação. O terceiro traz as opções: `enabled` desliga sem tirar o hook, `allowInInput` troca a regra do campo de texto e `preventDefault` (ligado por padrão) cancela a ação do navegador, como o Salvar página do `mod+s`.

```tsx title="opcoes-do-atalho.tsx"
import { Button, Kbd, SwitchField, TextareaField, useShortcut } from "@geminexus/reactify";
import { useState } from "react";

function SaveNoteShortcut() {
  const [note, setNote] = useState("Entregar na portaria, das 8h às 17h.");
  const [savedNote, setSavedNote] = useState(note);
  const [shortcutsOn, setShortcutsOn] = useState(true);
  const dirty = note !== savedNote;
  const save = () => setSavedNote(note);

  // Dois atalhos para a mesma ação; `enabled` desliga sem tirar o hook.
  useShortcut(["mod+s", "mod+enter"], save, { enabled: shortcutsOn && dirty });

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <TextareaField
        label="Observação da entrega"
        value={note}
        onChange={(value) => setNote(value ?? "")}
        rows={3}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="flat"
          color="primary"
          disabled={dirty ? false : "Nada mudou desde o último salvamento."}
          onClick={save}
        >
          Salvar observação
        </Button>
        <span className="flex items-center gap-2 text-meta text-muted-foreground">
          <Kbd keys="mod+s" size="sm" /> ou <Kbd keys="mod+enter" size="sm" />
        </span>
        <span className="text-meta text-muted-foreground" role="status">
          {dirty ? "Alterações não salvas" : "Tudo salvo"}
        </span>
      </div>
      <SwitchField
        label="Atalhos de teclado nesta tela"
        value={shortcutsOn}
        onChange={setShortcutsOn}
      />
    </div>
  );
}
```

### Exemplos

#### Os atalhos da tela num diálogo

`shift+?` abre a lista dos atalhos, numa `DescriptionList`: a ação no rótulo e o `Kbd` no valor. A lista sai dos mesmos dados que ligam os atalhos, e o botão ao lado abre o mesmo diálogo para quem não conhece o atalho.

```tsx title="atalhos-da-tela.tsx"
import { Button, DescriptionList, Dialog, Kbd, useShortcut } from "@geminexus/reactify";
import { KeyboardIcon } from "lucide-react";
import { useState } from "react";

import { shortcuts } from "./atalhos";

function ShortcutsHelp() {
  const [open, setOpen] = useState(false);
  // O atalho que mostra os atalhos; o botão ao lado faz o mesmo para quem não o conhece.
  useShortcut("shift+?", () => setOpen(true));
  return (
    <div className="flex flex-wrap items-center gap-3 p-6">
      <Button prependIcon={<KeyboardIcon aria-hidden />} onClick={() => setOpen(true)}>
        Atalhos do teclado
      </Button>
      <span className="flex items-center gap-2 text-meta text-muted-foreground">
        ou pressione <Kbd keys="shift+?" size="sm" />
      </span>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Atalhos do teclado"
        description="Valem na tela de pedidos, fora dos campos de texto."
        size="sm"
      >
        {/* A lista sai dos mesmos dados que ligam os atalhos. */}
        <DescriptionList
          items={shortcuts.map((shortcut) => ({
            label: shortcut.action,
            value: <Kbd keys={shortcut.keys} />,
          }))}
        />
      </Dialog>
    </div>
  );
}
```

```ts title="atalhos.ts"
/** Os atalhos da tela de pedidos, no mesmo texto do `useShortcut` e do `Kbd`. */
export const shortcuts = [
  { keys: "/", action: "Buscar pedido" },
  { keys: "n", action: "Novo pedido" },
  { keys: "mod+k", action: "Abrir a paleta de comandos" },
  { keys: "mod+shift+p", action: "Imprimir a etiqueta" },
  { keys: "alt+up", action: "Subir o pedido na fila" },
  { keys: "mod+enter", action: "Enviar para a separação" },
  { keys: "shift+?", action: "Ver os atalhos" },
];
```

#### Dica de atalho nas ações

No fim de cada ação, o atalho no tamanho pequeno ensina o caminho mais curto a quem usa o mouse, sem disputar com o rótulo.

```tsx title="dica-nas-acoes.tsx"
import { Button, Card, Kbd } from "@geminexus/reactify";
import { PrinterIcon, SendIcon, Trash2Icon } from "lucide-react";

const actions = [
  { id: "enviar", label: "Enviar para a separação", keys: "mod+enter", icon: SendIcon },
  { id: "imprimir", label: "Imprimir a etiqueta", keys: "mod+shift+p", icon: PrinterIcon },
  { id: "excluir", label: "Excluir o rascunho", keys: "mod+backspace", icon: Trash2Icon },
];

function ActionsWithHints() {
  return (
    <Card title="Pedido #4827" subtitle="Rascunho, 3 itens" className="w-full max-w-sm">
      <ul className="-mx-2 flex flex-col">
        {actions.map(({ id, label, keys, icon: Icon }) => (
          <li key={id}>
            <Button variant="text" block className="justify-between">
              <span className="flex items-center gap-2">
                <Icon aria-hidden />
                {label}
              </span>
              {/* Pequeno e no fim da linha: a dica não disputa com o rótulo. */}
              <Kbd keys={keys} size="sm" />
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
```

## Acessibilidade

- A peça é um `<kbd>`; com `keys`, cada tecla é um `<kbd>` dentro do `<kbd>` do atalho, como o HTML pede.
- A tecla que aparece como símbolo (⌘, ⇧, ↵, as setas) leva o nome por extenso para o leitor de tela; o `separator` fica fora dele.
- No servidor e antes de hidratar, `mod` aparece como Ctrl; no Mac, troca para ⌘ no navegador.
- Atalho é caminho a mais, nunca o único: toda ação com atalho tem também um botão ou um item de menu.
- Com o `useShortcut`, a tecla solta não dispara enquanto a pessoa digita num campo, e a tecla segurada não repete a ação. Evite tomar os atalhos do navegador e do leitor de tela.

## Quando usar e quando não usar

Use para mostrar uma tecla ou um atalho: no fim de um item de menu, numa dica, num campo de busca, na lista de atalhos da tela.

- Para ligar o atalho à ação, use o `useShortcut`, com o mesmo texto.
- Para a busca de comandos com atalho, use a **CommandPalette**.
- Para código e identificadores, use o **CodeBlock** ou `<code>`: o `Kbd` é só para teclas.
- Não crie atalho para ação rara nem para a que destrói sem confirmar.

## Veja também

- [CommandPalette](https://geminexus.github.io/Reactify/componentes/command-palette.md)
- [Tooltip](https://geminexus.github.io/Reactify/componentes/tooltip.md)
- [ActionMenu](https://geminexus.github.io/Reactify/componentes/action-menu.md)
