import{n as e,t}from"./kbd-Bj6EK8J4.js";import{q as n}from"./i18n-By0H2G2G.js";import{r,t as i}from"./define-C6gg7Qwt.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o=`/** Os atalhos da tela de pedidos, no mesmo texto do \`useShortcut\` e do \`Kbd\`. */
export const shortcuts = [
  { keys: "/", action: "Buscar pedido" },
  { keys: "n", action: "Novo pedido" },
  { keys: "mod+k", action: "Abrir a paleta de comandos" },
  { keys: "mod+shift+p", action: "Imprimir a etiqueta" },
  { keys: "alt+up", action: "Subir o pedido na fila" },
  { keys: "mod+enter", action: "Enviar para a separação" },
  { keys: "shift+?", action: "Ver os atalhos" },
];
`,s=`import { Kbd } from "@geminexus/reactify";

import { shortcuts } from "./atalhos";

export default function OrderShortcuts() {
  return (
    <ul className="flex w-full max-w-sm flex-col divide-y divide-border">
      {shortcuts.map((shortcut) => (
        <li key={shortcut.keys} className="flex items-center justify-between gap-4 py-2.5">
          <span className="text-ui">{shortcut.action}</span>
          {/* O mesmo texto do \`useShortcut\`: ⌘ no Mac, Ctrl no resto. */}
          <Kbd keys={shortcut.keys} />
        </li>
      ))}
    </ul>
  );
}
`,c=`import { Button, DescriptionList, Dialog, Kbd, useShortcut } from "@geminexus/reactify";
import { KeyboardIcon } from "lucide-react";
import { useState } from "react";

import { shortcuts } from "./atalhos";

export default function ShortcutsHelp() {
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
`,l=`import { Button, Card, Kbd } from "@geminexus/reactify";
import { PrinterIcon, SendIcon, Trash2Icon } from "lucide-react";

const actions = [
  { id: "enviar", label: "Enviar para a separação", keys: "mod+enter", icon: SendIcon },
  { id: "imprimir", label: "Imprimir a etiqueta", keys: "mod+shift+p", icon: PrinterIcon },
  { id: "excluir", label: "Excluir o rascunho", keys: "mod+backspace", icon: Trash2Icon },
];

export default function ActionsWithHints() {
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
`,u=`import { Button, Kbd, SwitchField, TextareaField, useShortcut } from "@geminexus/reactify";
import { useState } from "react";

export default function SaveNoteShortcut() {
  const [note, setNote] = useState("Entregar na portaria, das 8h às 17h.");
  const [savedNote, setSavedNote] = useState(note);
  const [shortcutsOn, setShortcutsOn] = useState(true);
  const dirty = note !== savedNote;
  const save = () => setSavedNote(note);

  // #region opcoes
  // Dois atalhos para a mesma ação; \`enabled\` desliga sem tirar o hook.
  useShortcut(["mod+s", "mod+enter"], save, { enabled: shortcutsOn && dirty });
  // #endregion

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
`,d=`import { Kbd } from "@geminexus/reactify";

export default function SizeAndSeparator() {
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
`,f=`import { Kbd } from "@geminexus/reactify";

export default function HandWrittenKeys() {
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
`,p=`import { Button, Dialog, Kbd, TextField, useShortcut } from "@geminexus/reactify";
import { useRef, useState } from "react";

export default function OrderScreenShortcuts() {
  const searchRef = useRef<HTMLElement>(null);
  const [newOrderOpen, setNewOrderOpen] = useState(false);

  // #region atalhos
  // Tecla solta: não dispara enquanto a pessoa digita num campo.
  useShortcut("/", () => searchRef.current?.focus());
  // Com \`mod\`, vale também com o foco num campo.
  useShortcut("mod+k", () => setNewOrderOpen(true));
  // #endregion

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
`,m=a(),h=i({name:`Kbd`,slug:`kbd`,category:`dados`,summary:"Tecla ou atalho de teclado como a pessoa o vê no teclado dela: ⌘K no Mac, Ctrl K no resto. O mesmo texto liga o atalho à ação, com o `useShortcut`.",thumbnail:(0,m.jsxs)(`div`,{className:`flex w-64 items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-ui text-muted-foreground`,children:[(0,m.jsx)(n,{"aria-hidden":!0,className:`size-4`}),(0,m.jsx)(`span`,{className:`flex-1`,children:`Buscar pedido`}),(0,m.jsx)(t,{keys:`mod+k`})]}),thumbnailScale:.9,usage:{component:t,controls:[{prop:`keys`,kind:`segment`,options:[`mod+k`,`mod+shift+p`,`alt+up`,`shift+?`,`escape`],initial:`mod+k`},{prop:`size`,kind:`segment`,options:[`md`,`sm`]},{prop:`separator`,kind:`switch`,on:{value:`+`,code:`"+"`}}]},api:[`Kbd`],anatomy:{parts:e,labels:{root:`Raiz (o atalho inteiro)`,key:`Tecla`,separator:`Separador`},render:e=>(0,m.jsx)(t,{keys:`mod+shift+p`,separator:`+`,classNames:e})},guide:{props:[{title:`Atalho que se adapta ao sistema`,text:"`keys` recebe o atalho em texto, com as partes separadas por `+`: os modificadores `mod`, `ctrl`, `meta`, `alt` e `shift` e, por último, a tecla. `mod` aparece como ⌘ no Mac e Ctrl no resto; no Mac, os outros modificadores também viram símbolo (⌥, ⇧). Setas, Enter e Backspace saem como símbolo em qualquer sistema.",example:r(`kbd-atalhos`,{"atalhos.tsx":s,"atalhos.ts":o})},{title:`Tecla escrita à mão`,text:"Com `children`, a peça desenha o texto como veio, sem adaptar: serve à tecla solta no meio de uma frase (`F2`, `Tab`). Passe `keys` ou `children`, não os dois.",example:r(`kbd-tecla-a-mao`,{"tecla-a-mao.tsx":f})},{title:`Tamanho e separador`,text:'`size` é `"sm"`, `"md"` (padrão `"md"`); o menor cabe na linha de um menu, no fim de um campo e ao lado de um texto pequeno. `separator` põe um nó entre as teclas (um “+”), fora do leitor de tela; sem ele, só o espaço.',example:r(`kbd-tamanho-e-separador`,{"tamanho-e-separador.tsx":d})},{title:`Ligar o atalho à ação: useShortcut`,text:"O `Kbd` só mostra. Quem liga a tecla à ação é o `useShortcut(atalho, ação)`, com o mesmo texto, enquanto o componente está montado. A tecla solta (`/`) não dispara com o foco num campo de texto; o atalho com `mod`, `ctrl`, `meta` ou `alt` dispara. Clique no quadro antes de testar: o teclado vai para onde está o foco.",example:r(`kbd-use-shortcut`,{"use-shortcut.tsx":p},{layout:`app`,height:`content`})},{title:`Vários atalhos e as opções`,text:"O primeiro argumento aceita uma lista: vários atalhos para a mesma ação. O terceiro traz as opções: `enabled` desliga sem tirar o hook, `allowInInput` troca a regra do campo de texto e `preventDefault` (ligado por padrão) cancela a ação do navegador, como o Salvar página do `mod+s`.",example:r(`kbd-opcoes-do-atalho`,{"opcoes-do-atalho.tsx":u})}],examples:[{title:`Os atalhos da tela num diálogo`,text:"`shift+?` abre a lista dos atalhos, numa `DescriptionList`: a ação no rótulo e o `Kbd` no valor. A lista sai dos mesmos dados que ligam os atalhos, e o botão ao lado abre o mesmo diálogo para quem não conhece o atalho.",example:r(`kbd-atalhos-da-tela`,{"atalhos-da-tela.tsx":c,"atalhos.ts":o},{layout:`app`,height:`content`})},{title:`Dica de atalho nas ações`,text:`No fim de cada ação, o atalho no tamanho pequeno ensina o caminho mais curto a quem usa o mouse, sem disputar com o rótulo.`,example:r(`kbd-dica-nas-acoes`,{"dica-nas-acoes.tsx":l})}]},a11y:{notes:["A peça é um `<kbd>`; com `keys`, cada tecla é um `<kbd>` dentro do `<kbd>` do atalho, como o HTML pede.","A tecla que aparece como símbolo (⌘, ⇧, ↵, as setas) leva o nome por extenso para o leitor de tela; o `separator` fica fora dele.","No servidor e antes de hidratar, `mod` aparece como Ctrl; no Mac, troca para ⌘ no navegador.",`Atalho é caminho a mais, nunca o único: toda ação com atalho tem também um botão ou um item de menu.`,"Com o `useShortcut`, a tecla solta não dispara enquanto a pessoa digita num campo, e a tecla segurada não repete a ação. Evite tomar os atalhos do navegador e do leitor de tela."]},agent:{extras:[{name:`useShortcut`,text:'Liga um atalho de teclado da página a uma ação, enquanto o componente está montado: `useShortcut(atalho, ação, opções)`. O atalho é texto (`"mod+k"`, `"/"`, `"shift+?"`, `"escape"`) ou uma lista deles; `mod` é ⌘ no Mac e Ctrl no resto. Tecla solta não dispara com o foco num campo de texto. Opções: `enabled`, `allowInInput` e `preventDefault`. Mostre o atalho com `<Kbd keys="…" />`, com o mesmo texto.',usage:`useShortcut("mod+k", () => setPaletteOpen(true));
useShortcut("/", () => searchRef.current?.focus());`},{name:`shortcutKeys`,text:"As teclas de um atalho como a pessoa as vê, para desenhar fora do `Kbd`: uma lista de `{ label, spoken? }` (`spoken` é o nome por extenso do símbolo). O segundo argumento diz se o aparelho é da Apple; sem ele, vale o `isApplePlatform()`, que no servidor é `false`.",usage:`shortcutKeys("mod+shift+p", true).map((key) => key.label); // ["⌘", "⇧", "P"]
shortcutKeys("mod+shift+p", false).map((key) => key.label); // ["Ctrl", "Shift", "P"]`}]},related:[`CommandPalette`,`Tooltip`,`ActionMenu`],whenToUse:"Use para mostrar uma tecla ou um atalho: no fim de um item de menu, numa dica, num campo de busca, na lista de atalhos da tela.\n\n- Para ligar o atalho à ação, use o `useShortcut`, com o mesmo texto.\n- Para a busca de comandos com atalho, use a **CommandPalette**.\n- Para código e identificadores, use o **CodeBlock** ou `<code>`: o `Kbd` é só para teclas.\n- Não crie atalho para ação rara nem para a que destrói sem confirmar."});export{h as default};