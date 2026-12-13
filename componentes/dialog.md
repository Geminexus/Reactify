# Dialog

Diálogo modal com título, corpo que rola e rodapé de ações. Abre pelo gatilho sem estado no app, vira bottom sheet no celular e pergunta antes de perder o que foi digitado.

```tsx
import { Dialog, Confirmation } from "@geminexus/reactify";
```

## API

### Dialog

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `breakpointsOf` | `"screen" \| "container"` | — | De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint). Sem a prop, os breakpoints são os da tela (`md:`); uma caixa de 672px nunca chegaria ao `@kit-md` (um formulário de duas colunas viraria uma). O diálogo abre em portal, fora de qualquer painel, então não herda o contêiner de onde foi aberto. `"container"` (opt-in) faz o conteúdo seguir a largura da caixa (ou do sheet), que ganha `@container`; `"screen"` é o mesmo que sem a prop. |
| `open` | `boolean` | — | Diálogo aberto (controlado). Sem ele, o diálogo guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Padrão `false`. |
| `trigger` | `TriggerElement` | — | Elemento que abre o diálogo (um `Button`): o `onClick` dele roda antes e, com `preventDefault`, o diálogo não abre; o foco volta a ele ao fechar. Sem `open`, `defaultOpen` nem `trigger`, o diálogo nunca abre. |
| `title` (obrigatória) | `ReactNode` | — | Título; o texto dele é o nome acessível do diálogo. Aceita nó (um número em negrito, um link): o nome vem do texto que ele desenha. |
| `description` | `ReactNode` | — | Frase de apoio sob o título, ligada ao diálogo como descrição acessível. Aceita nó, como o `title`. |
| `headingLevel` | `HeadingLevel` | — | Nível do título (`h1`…`h6`), para o diálogo seguir a hierarquia da página. Sem ele, o título é `h2`. |
| `children` | `DialogContent` | — | Corpo do diálogo, entre o cabeçalho e o rodapé; rola por dentro quando não cabe. Em função, recebe `{ close }`. |
| `actions` | `DialogContent` | — | Ações do rodapé; o botão principal é o último. Em função, recebe `{ close }`: `actions={({ close }) => <Button onClick={close}>Cancelar</Button>}`. |
| `closable` (aceita breakpoint) | `Responsive<boolean>` | `true` | Mostra o X (Fechar) no canto. Padrão `true`. Com `false`, o diálogo fecha pelas `actions`, Esc, clique fora e o gesto (esses, só sem `persistent`): o `closable` só controla o X. Aceita valor por breakpoint, resolvido por CSS (o X fica montado e some, e o respiro do cabeçalho some junto), pela tela ou, com `breakpointsOf="container"`, pela caixa; o `mobile` segue a tela. @example <Dialog closable={{ mobile: false }} title="Renomear projeto">…</Dialog> // sem o X no celular |
| `titleHidden` (aceita breakpoint) | `Responsive<boolean>` | `false` | Deixa o título só para o leitor de tela: continua dando nome ao diálogo, mas não aparece. Aceita valor por breakpoint, resolvido por CSS, como o `closable` (`{ mobile: true }`: escondido só no celular, onde a alça do sheet já basta). Sem descrição nem `slots.header`, o cabeçalho some junto onde o título some, e o corpo sobe até a alça (ou até o topo da caixa); com o X à vista, ele fica no canto, sobre o topo do corpo. Padrão `false`. @example <Dialog title="Detalhes do pedido" titleHidden={{ mobile: true }}>…</Dialog> |
| `maximized` | `boolean` | — | No sheet do celular, se ele ocupa a tela inteira (o que a alça alterna). Controlado com `onMaximizedChange`; sem ele, estado interno, que volta ao `defaultMaximized` a cada abertura. Na caixa, não vale. O conteúdo lê e muda o mesmo estado por `useDialogControls()` (ou pelo `children` em função). |
| `defaultMaximized` | `boolean` | `false` | O `maximized` de cada abertura sem controle. Padrão `false` (a altura do conteúdo). |
| `background` | `ReactNode` | — | Fundo atrás do painel inteiro (alça, cabeçalho, corpo e rodapé), no formato dele: segue o raio da caixa e o do sheet (reto quando maximizado), fica parado enquanto o corpo rola e não recebe toque. Para a capa borrada de um item, um degradê da marca, uma textura. A camada é a parte `background` (`classNames.background`); o conteúdo dela ocupa a camada inteira (posicione dentro dela, como um `absolute` no topo). @example <Dialog title="Pedido 1042" background={<div className="h-full bg-linear-to-b from-primary/30 to-transparent" />}>…</Dialog> |
| `confirmOnClose` | `boolean \| (() => boolean)` | `false` | Pergunta "Descartar alterações?" antes de fechar por Esc, clique fora, o gesto "voltar" do sistema (`close-watcher`), arrastar o sheet ou a alça para baixo e o X (Fechar). A função é lida na hora de fechar (o estado sujo do formulário, por exemplo). O `close()` do conteúdo, ações que fecham por conta própria e o fechar programático (`open` controlado) não perguntam. |
| `size` (aceita breakpoint) | `Responsive<DialogSize>` | `"md"` | Largura máxima a partir de `sm`; não vale em tela cheia nem no sheet. Aceita valor por breakpoint (`{ base: "md", lg: "lg" }`), sempre pela tela: a caixa abre sobre a página, fora de qualquer contêiner (o escopo de contêiner do Dialog vale para o conteúdo dela). Resolvido por CSS, sem esperar a hidratação. |
| `fullscreen` | `boolean \| "mobile"` | `false` | Tela cheia em qualquer tamanho (`true`) ou só no celular (`"mobile"`). |
| `mobile` | `"sheet" \| "dialog"` | `"sheet"` | Forma no celular (abaixo de `md`): `"sheet"` é o bottom sheet com alça; `"dialog"` mantém a caixa centrada. |
| `persistent` | `boolean` | `false` | Nenhuma via implícita fecha: Esc, clique fora, o gesto "voltar" do sistema (`close-watcher`), arrastar o sheet para baixo e arrastar a alça. A cada tentativa o dialog pulsa para avisar (com movimento reduzido, o anel do popup se reforça). Fecha só por um botão explícito (o Fechar ou uma ação que chame `close()`). Com `confirmOnClose`, o Fechar ainda pergunta antes. Com `closable={false}`, passe `actions` que fechem. |
| `loading` | `boolean` | `false` | Trabalho em andamento (um envio): nenhuma via fecha nem pergunta. O X fica desabilitado, e Esc, clique fora, o gesto e a alça pulsam como no `persistent`. Só o `close()` e o fechar programático do app fecham. |
| `role` | `"dialog" \| "alertdialog"` | `"dialog"` | Papel do popup. `"alertdialog"` é das confirmações do próprio kit (o `confirm()` e o "Descartar alterações?"); o padrão é `"dialog"`. |
| `className` | `string` | — | Classes extras no popup (a caixa ou o sheet); vencem as do kit no merge. A largura da caixa vem com `sm:` (`sm:max-w-md`): para trocá-la, use o mesmo prefixo (`sm:max-w-xl`). |
| `classNames` | `ClassNames<DialogPart>` | — | Classes por parte (`dialogParts`): `backdrop`, `background` (com o `background`), `header`, `title`, `description`, `body`, `footer`, `close` e `handle` (só no sheet). A parte que não aparece não recebe classe. Os `data-*` de estado estão em `dialogStates` (`data-fullscreen`, `data-maximized`, `data-refused`…). |
| `slots` | `Slots<{ header: DialogHeaderSlot; }>` | — | Conteúdo das partes. `header`: o conteúdo do cabeçalho inteiro (um selo ou um ícone ao lado do título, um passo acima dele). Recebe o `title`, a `description` e as peças do kit (`renderTitle`, `renderDescription`) e o padrão (`renderDefault`, os dois juntos). O kit mantém a faixa do cabeçalho (o recuo, o lugar do X) e a parte `header` do `classNames`. Aceita padrão pelo `KitDefaults` (chave `Dialog`). @example slots={{ header: ({ renderTitle, renderDescription }) => ( <> <div className="flex items-center gap-2">{renderTitle()}<Badge>Rascunho</Badge></div> {renderDescription()} </> ) }} |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (ativador, X, Esc, clique fora, gesto, arrastar o sheet, `close()`). |
| `onOpenChangeComplete` | `(open: boolean) => void` | Chamado quando a animação de abrir ou de fechar termina (depois da saída, ao fechar). |
| `onSubmit` | `(event: FormEvent<HTMLFormElement>, controls: DialogControls) => void` | Torna corpo e rodapé um `<form>`: Enter num campo ou um `type="submit"` nas `actions` envia. O kit chama `event.preventDefault()` antes, então a página não recarrega. O segundo argumento traz `{ close }`, para fechar depois de salvar sem estado no app. Com `loading`, o envio é ignorado (o Enter num campo não reenvia). Não use com outro `<form>` dentro (como o do `FormDialog`): formulário aninhado é inválido. |
| `onMaximizedChange` | `(maximized: boolean) => void` | Avisa quando a alça ou o conteúdo maximiza ou volta à altura do conteúdo. |

#### Slots

- `slots.header`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<DialogHeaderSlot>`

#### Partes

- `className`
  - `data-fullscreen`: A caixa ocupa a tela inteira (`fullscreen`, ou `"mobile"` no celular).
  - `data-maximized`: O sheet do celular está maximizado (pela alça).
  - `data-sheet-dragging`: A alça do sheet está sendo arrastada (a altura e, abaixo da altura compacta, a posição seguem o ponteiro).
  - `data-refused`: Uma tentativa de fechar foi recusada (`persistent`, `loading`) e há movimento reduzido no lugar do pulso; sai na próxima entrada de ponteiro ou tecla.
- `classNames.backdrop`
- `classNames.background`
- `classNames.header`
- `classNames.title`
- `classNames.description`
- `classNames.body`
  - `data-scroll-start`: O corpo rola e há conteúdo escondido acima da vista.
  - `data-scroll-end`: O corpo rola e há conteúdo escondido abaixo da vista.
- `classNames.footer`
- `classNames.close`
- `classNames.handle`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DialogContent](https://geminexus.github.io/Reactify/api/tipos/DialogContent.md), [DialogControls](https://geminexus.github.io/Reactify/api/tipos/DialogControls.md), [DialogHeaderSlot](https://geminexus.github.io/Reactify/api/tipos/DialogHeaderSlot.md), [DialogPart](https://geminexus.github.io/Reactify/api/tipos/DialogPart.md), [DialogSize](https://geminexus.github.io/Reactify/api/tipos/DialogSize.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TriggerElement](https://geminexus.github.io/Reactify/api/tipos/TriggerElement.md).

### Confirmation

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Confirmação aberta (controlada). Sem ela, a confirmação guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberta (não controlada). Padrão `false`. |
| `trigger` | `TriggerElement` | — | Elemento que abre a confirmação (um `Button`); o `onClick` dele roda antes e, com `preventDefault`, ela não abre. Sem `open`, `defaultOpen` nem `trigger`, a confirmação nunca abre. |
| `kind` | `ConfirmationKind` | `"confirm"` | Qual pedido do kit ela atende; chega aos slots em `vars.kind`. Padrão: `confirm`. |
| `title` (obrigatória) | `string` | — | Pergunta; é o nome acessível do `alertdialog`. |
| `description` | `string` | — | Frase de apoio sob a pergunta. |
| `confirmLabel` (obrigatória) | `string` | — | Verbo do que acontece ("Excluir fatura"), nunca "OK". |
| `cancelLabel` | `string` | — | Rótulo de quem desiste. Padrão: o `cancel` das mensagens do kit. |
| `destructive` | `boolean` | `false` | Apaga ou interrompe: botão destrutivo, com o ícone `icons.delete`. Padrão: `false`. |
| `loading` | `boolean` | `false` | A ação de confirmar está em andamento: o botão de confirmar carrega (o rótulo não muda), e Cancelar, o X, o Esc e o clique fora não fecham. O `onConfirm` em `Promise` liga o carregando sozinho. |
| `error` | `ReactNode` | — | A ação falhou: um aviso `danger` abaixo da descrição, com o título `actionFailed` das mensagens e este conteúdo como detalhe (`true` mostra só o título). Os botões seguem ativos, para tentar de novo. Quando passado, vence o erro do `onConfirm` em `Promise`. |
| `className` | `string` | — | Classes extras no popup (a caixa), como o `className` do `Dialog`. |
| `classNames` | `ClassNames<ConfirmationPart>` | — | Classes por parte (`confirmationParts`). |
| `slots` | `ConfirmationSlots` | — | Conteúdo por parte (`confirmationParts`); ver `Confirmation`. |
| `slotProps` | `SlotProps<ConfirmationSlotProps>` | — | Props das subpeças do kit (`ConfirmationSlotProps`): `dialog`, `confirmButton`, `cancelButton` e `alert`. Aceita padrão pelo `KitDefaults` (chave `Confirmation`). @example <Confirmation title="Arquivar o pedido?" confirmLabel="Arquivar" onConfirm={archive} slotProps={{ confirmButton: { variant: "tonal" } }} /> |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar: o ativador, Cancelar, Esc, clique fora, o X e o fim do `onConfirm` (`false`). |
| `onConfirm` | `() => void \| Promise<unknown>` | Clique no botão de confirmar. Depois dele, a confirmação fecha (no não controlado) ou chama `onOpenChange(false)`. Em `Promise`, espera carregando: resolver fecha; rejeitar mantém aberta com o erro (`messages.actionFailed` e o detalhe do servidor, `errorDetail`), para tentar de novo. |

#### Slots

- `slots.title`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ConfirmationVars>`
- `slots.error`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ConfirmationVars>`
- `slots.description`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ConfirmationVars>`
- `slots.confirm`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ConfirmationVars>`
- `slots.cancel`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ConfirmationVars>`
- `slots.confirmIcon`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ConfirmationVars>`

#### Partes

- `className`
  - `data-fullscreen`: A caixa ocupa a tela inteira (o `fullscreen` da chave `Dialog` dos padrões).
  - `data-maximized`: O sheet do celular está maximizado (`slotProps.dialog.mobile` em `"sheet"`).
  - `data-sheet-dragging`: A alça do sheet está sendo arrastada (a altura segue o ponteiro).
  - `data-refused`: Uma tentativa de fechar foi recusada (carregando) e há movimento reduzido no lugar do pulso; sai na próxima entrada de ponteiro ou tecla.
- `classNames.title`
- `classNames.description`
- `classNames.cancel`
- `classNames.confirm`
- `classNames.confirmIcon`
- `classNames.error`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ConfirmationKind](https://geminexus.github.io/Reactify/api/tipos/ConfirmationKind.md), [ConfirmationPart](https://geminexus.github.io/Reactify/api/tipos/ConfirmationPart.md), [ConfirmationSlotProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationSlotProps.md), [ConfirmationSlots](https://geminexus.github.io/Reactify/api/tipos/ConfirmationSlots.md), [ConfirmationVars](https://geminexus.github.io/Reactify/api/tipos/ConfirmationVars.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [TriggerElement](https://geminexus.github.io/Reactify/api/tipos/TriggerElement.md).

## Peças

### Confirmation

A confirmação declarativa, com gatilho próprio: o mesmo `alertdialog` do `confirm()`, centrado também no celular. O `onConfirm` em `Promise` deixa a caixa carregando até resolver.

```tsx title="confirmation.tsx"
import { Button, Confirmation, toast } from "@geminexus/reactify";
import { ArchiveIcon } from "lucide-react";
import { useState } from "react";

function ArchiveTasks() {
  const [done, setDone] = useState(12);
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-meta text-muted-foreground tabular-nums">
        {done} tarefas concluídas no quadro
      </p>
      <Confirmation
        trigger={
          <Button
            variant="outlined"
            color="neutral"
            prependIcon={<ArchiveIcon aria-hidden />}
            disabled={done === 0 ? "Não há tarefa concluída para arquivar." : false}
          >
            Arquivar concluídas
          </Button>
        }
        title="Arquivar as tarefas concluídas?"
        description="Elas saem do quadro e ficam no arquivo do projeto, de onde dá para restaurar."
        confirmLabel="Arquivar tarefas"
        cancelLabel="Manter no quadro"
        // Em `Promise`, a caixa espera carregando e fecha quando ela resolve.
        onConfirm={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          toast.success(`${done} tarefas arquivadas`);
          setDone(0);
        }}
      />
    </div>
  );
}
```

[API do Confirmation](https://geminexus.github.io/Reactify/api/Confirmation.md)

## Guia

### Props

#### Formulário e fechar por dentro

Com `onSubmit`, corpo e rodapé viram um `<form>`: Enter num campo ou o botão `type="submit"` envia, sem recarregar a página. `actions` e `children` em função recebem `{ close }`, que fecha sem estado no app. `slots.header` troca o conteúdo do cabeçalho (um selo ao lado do título) e recebe `renderTitle`, `renderDescription` e `renderDefault`: desenhe o título do kit, que dá nome ao diálogo.

```tsx title="nova-tarefa.tsx"
import { Button, Dialog, TextField, toast } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

interface Task {
  id: string;
  title: string;
  assignee: string;
}

const initialTasks: Task[] = [
  { id: "t-101", title: "Conferir o estoque de café", assignee: "Renata Souza" },
  { id: "t-102", title: "Enviar a fatura da Padaria Trigo Fino", assignee: "Diego Martins" },
];

function NewTask() {
  const [tasks, setTasks] = useState(initialTasks);
  const [title, setTitle] = useState<string | undefined>();
  const [assignee, setAssignee] = useState<string | undefined>();
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-body font-semibold">Tarefas da semana</p>
        <Dialog
          trigger={
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Nova tarefa
            </Button>
          }
          title="Nova tarefa"
          description="Ela entra na lista de quem for o responsável."
          onSubmit={(_event, { close }) => {
            setTasks((current) => [
              ...current,
              { id: `t-${current.length + 101}`, title: title ?? "", assignee: assignee ?? "" },
            ]);
            setTitle(undefined);
            setAssignee(undefined);
            close();
            toast.success("Tarefa criada");
          }}
          actions={({ close }) => (
            <>
              <Button variant="outlined" color="neutral" onClick={close}>
                Cancelar
              </Button>
              <Button type="submit" variant="flat" color="primary">
                Criar tarefa
              </Button>
            </>
          )}
        >
          <div className="flex flex-col gap-4">
            <TextField label="Título" required value={title} onChange={setTitle} />
            <TextField
              label="Responsável"
              placeholder="Quem vai fazer"
              value={assignee}
              onChange={setAssignee}
            />
          </div>
        </Dialog>
      </div>
      <ul className="divide-y divide-border rounded-lg border border-border">
        {tasks.map((task) => (
          <li key={task.id} className="flex flex-col gap-0.5 px-4 py-3">
            <span className="text-body">{task.title}</span>
            <span className="text-meta text-muted-foreground">
              {task.assignee || "Sem responsável"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

#### Confirmar ao fechar

Mude o endereço e tente sair com Esc, o X ou um clique fora: `confirmOnClose` pergunta "Descartar alterações?". Em função, é lido na hora de fechar. O Cancelar e o Salvar fecham pelo `close()`, sem perguntar.

```tsx title="confirmar-ao-fechar.tsx"
import { Button, Dialog, TextField, toast } from "@geminexus/reactify";
import { MapPinIcon } from "lucide-react";
import { useState } from "react";

function DeliveryAddress() {
  const [saved, setSaved] = useState("Rua das Laranjeiras, 120 · Centro");
  const [draft, setDraft] = useState<string | undefined>(saved);
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <MapPinIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="text-ui font-semibold">Entrega do pedido 4821</p>
          <p className="text-meta text-muted-foreground">{saved}</p>
        </div>
      </div>
      <Dialog
        trigger={
          <Button variant="outlined" color="neutral" onClick={() => setDraft(saved)}>
            Editar endereço
          </Button>
        }
        title="Endereço de entrega"
        description="Vale para o pedido 4821 e para as próximas compras do cliente."
        // Lida na hora de fechar: só pergunta quando o rascunho mudou.
        confirmOnClose={() => draft !== saved}
        actions={({ close }) => (
          <>
            <Button variant="outlined" color="neutral" onClick={close}>
              Cancelar
            </Button>
            <Button
              variant="flat"
              color="primary"
              onClick={() => {
                setSaved(draft ?? "");
                close();
                toast.success("Endereço salvo");
              }}
            >
              Salvar endereço
            </Button>
          </>
        )}
      >
        <TextField label="Rua, número e bairro" value={draft} onChange={setDraft} />
      </Dialog>
    </div>
  );
}
```

#### Escolha obrigatória

`persistent` recusa Esc, clique fora e o gesto de voltar (o diálogo pulsa para avisar) e `closable={false}` tira o X: a pessoa decide por uma das ações.

```tsx title="persistente.tsx"
import { Button, Dialog } from "@geminexus/reactify";
import { useState } from "react";

const warehouses = [
  { id: "norte", name: "Depósito Norte", stock: "9 unidades; o resto chega em 2 dias" },
  { id: "centro", name: "Depósito Centro", stock: "12 unidades em estoque" },
];

function ChooseWarehouse() {
  const [chosen, setChosen] = useState<string | undefined>();
  return (
    <div className="flex flex-col items-start gap-3">
      <Dialog
        trigger={
          <Button variant="flat" color="primary">
            Separar pedido 4821
          </Button>
        }
        // Sem o X e sem Esc nem clique fora: o pedido só segue com um depósito.
        closable={false}
        persistent
        title="Escolha o depósito de saída"
        description="O pedido 4821 só segue para a separação com um depósito definido."
        actions={({ close }) =>
          warehouses.map((warehouse, index) => (
            <Button
              key={warehouse.id}
              variant={index === warehouses.length - 1 ? "flat" : "outlined"}
              color={index === warehouses.length - 1 ? "primary" : "neutral"}
              onClick={() => {
                setChosen(warehouse.name);
                close();
              }}
            >
              {warehouse.name}
            </Button>
          ))
        }
      >
        <ul className="flex flex-col gap-1 text-body">
          {warehouses.map((warehouse) => (
            <li key={warehouse.id}>
              <span className="font-semibold">{warehouse.name}</span>: {warehouse.stock}
            </li>
          ))}
        </ul>
      </Dialog>
      <p className="text-meta text-muted-foreground">
        {chosen ? `Sai do ${chosen}.` : "Nenhum depósito escolhido."}
      </p>
    </div>
  );
}
```

#### Celular

Abaixo de 768px de tela (`md`), o diálogo vira bottom sheet com alça: tocar nela, ou arrastá-la para cima, ocupa a tela; arrastar para baixo fecha, e a saída segue o ritmo do dedo. Maximizado, a alça descendo encolhe o sheet até a altura do conteúdo (ou da dobra) e, dali, o desliza para fora: soltar abaixo dessa altura, ou num arremesso para baixo, fecha num gesto só; acima dela, volta ao compacto. `mobile="dialog"` mantém a caixa centrada, e `fullscreen="mobile"` abre em tela cheia. O maximizar é estado do app quando ele quiser (`maximized`, `defaultMaximized`, `onMaximizedChange`), e o conteúdo o lê e muda por `useDialogControls()` (um "Ver mais" que abre o sheet inteiro), com o `expanding` enquanto a alça sobe. `<DialogFold />` marca até onde o sheet abre: o resto fica montado embaixo e aparece ao arrastar ou maximizar. Aqui o exemplo abre já aberto (`defaultOpen`).

```tsx title="celular.tsx"
import { Button, Dialog, useFormat } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

const shipment = {
  order: "4821",
  customer: "Mercado Boa Safra",
  carrier: "Transportes Rota Sul",
  tracking: "RS-88231-BR",
  forecast: new Date(2026, 11, 9),
  volumes: 3,
};

function ShipmentSheet() {
  const { formatDate, formatCount } = useFormat();
  return (
    <Dialog
      // Abre já aberto, para o quadro mostrar o sheet; no app, quem abre é o botão.
      defaultOpen
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<TruckIcon aria-hidden />}>
          Ver entrega
        </Button>
      }
      title={`Entrega do pedido ${shipment.order}`}
      description={shipment.customer}
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Copiar rastreio
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Avisar o cliente
          </Button>
        </>
      )}
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body">
        <dt className="text-muted-foreground">Transportadora</dt>
        <dd>{shipment.carrier}</dd>
        <dt className="text-muted-foreground">Rastreio</dt>
        <dd className="font-mono">{shipment.tracking}</dd>
        <dt className="text-muted-foreground">Previsão</dt>
        <dd className="tabular-nums">{formatDate(shipment.forecast, "date")}</dd>
        <dt className="text-muted-foreground">Volumes</dt>
        <dd className="tabular-nums">{formatCount(shipment.volumes)}</dd>
      </dl>
    </Dialog>
  );
}
```

#### Fundo e título escondido

`background` desenha atrás do painel inteiro (alça, cabeçalho, corpo e rodapé), no formato dele: segue o raio da caixa e o do sheet, que fica reto quando maximizado, e não rola com o corpo. Serve para a capa borrada de um item ou um degradê. `titleHidden` deixa o título só para o leitor de tela, por breakpoint (`{ mobile: true }`): sem descrição, o cabeçalho some junto e o conteúdo sobe até a alça.

```tsx title="fundo-do-painel.tsx"
import { Button, Dialog } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";

function OrderBackdrop() {
  return (
    <Dialog
      // Abre já aberto, para o quadro mostrar o sheet; no app, quem abre é o botão.
      defaultOpen
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<PackageIcon aria-hidden />}>
          Ver pedido
        </Button>
      }
      title="Pedido 1042"
      // No celular, a alça basta: o título fica só para o leitor de tela.
      titleHidden={{ mobile: true }}
      closable={{ mobile: false }}
      // Atrás do painel inteiro, no formato dele, parado enquanto o corpo rola.
      background={
        <div className="h-full bg-linear-to-b from-primary/35 via-primary/10 to-transparent" />
      }
    >
      <div className="flex flex-col gap-2 text-body">
        <span className="text-title">Pedido 1042</span>
        <span>Mercado Boa Safra · 3 volumes</span>
        <span className="text-muted-foreground">Previsão de entrega: 9 de dezembro</span>
      </div>
    </Dialog>
  );
}
```

#### Breakpoints da caixa

A caixa abre num portal, fora de qualquer painel. Com `breakpointsOf="container"`, os valores por breakpoint do conteúdo seguem a largura dela: no `size="lg"` (672px), preço e estoque ficam lado a lado a partir de 640px de caixa (`sm`); no sheet do celular, um embaixo do outro.

```tsx title="caixa-como-conteiner.tsx"
import { Button, CurrencyField, Dialog, NumberField, Stack, TextField } from "@geminexus/reactify";
import { PackagePlusIcon } from "lucide-react";

function NewProduct() {
  return (
    <Dialog
      trigger={
        <Button variant="flat" color="primary" prependIcon={<PackagePlusIcon aria-hidden />}>
          Novo produto
        </Button>
      }
      title="Novo produto"
      description="Ele aparece no catálogo assim que for salvo."
      size="lg"
      // Os breakpoints do conteúdo seguem a caixa (672px no `lg`), não a tela.
      breakpointsOf="container"
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Cancelar
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Salvar produto
          </Button>
        </>
      )}
    >
      <Stack gap="md">
        <TextField label="Nome" defaultValue="Café em grãos 1 kg" />
        {/* Lado a lado a partir de 640px de caixa (`sm`); no sheet do celular, um embaixo do outro. */}
        <Stack direction={{ base: "vertical", sm: "horizontal" }} gap="md">
          <CurrencyField className="flex-1" label="Preço" defaultValue={64.9} />
          <NumberField className="flex-1" label="Estoque inicial" defaultValue={120} />
        </Stack>
      </Stack>
    </Dialog>
  );
}
```

#### Subpeças da confirmação

`slotProps` troca as props das subpeças da `Confirmation` sem mudar o comportamento: `dialog` (`size`, `mobile`, `className`, `classNames`), `confirmButton` e `cancelButton` (`variant`, `color`, `className`) e `alert` (o erro). O `classNames.confirm` e o `cancel` continuam e somam. As props nativas (`data-*`, `ref`) chegam à caixa, no `Dialog` e na `Confirmation`; os estados (`data-fullscreen`, `data-maximized`, `data-refused`) estão em `dialogStates`.

```tsx title="confirmation-subpecas.tsx"
import { Button, Confirmation, toast } from "@geminexus/reactify";
import { useState } from "react";

function CancelOrder() {
  const [status, setStatus] = useState<"aberto" | "cancelado">("aberto");
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-meta text-muted-foreground">Pedido #1093: {status}</p>
      <Confirmation
        trigger={
          <Button
            variant="outlined"
            color="destructive"
            disabled={status === "cancelado" ? "O pedido já foi cancelado." : false}
          >
            Cancelar pedido
          </Button>
        }
        title="Cancelar o pedido #1093?"
        description="O cliente recebe o aviso por e-mail e o estoque dos 3 itens volta para a loja."
        confirmLabel="Cancelar pedido"
        cancelLabel="Manter pedido"
        destructive
        onConfirm={() => {
          setStatus("cancelado");
          toast.success("Pedido #1093 cancelado");
        }}
        // As subpeças do kit, sem trocar o comportamento: a caixa média e o
        // botão de confirmar tonal.
        slotProps={{ dialog: { size: "md" }, confirmButton: { variant: "tonal" } }}
      />
    </div>
  );
}
```

#### Controlado

Com `open` e `onOpenChange`, o app decide quando abrir: aqui, um diálogo só serve a lista inteira e mostra o pedido escolhido.

```tsx title="pedido-controlado.tsx"
import { Button, Dialog, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const orders = [
  { id: "4821", customer: "Mercado Boa Safra", total: 1289.5, items: 14 },
  { id: "4822", customer: "Padaria Trigo Fino", total: 342.8, items: 6 },
  { id: "4830", customer: "Farmácia Vida Nova", total: 2075.4, items: 21 },
];

function OrderDetails() {
  const { formatNumber, formatCount } = useFormat();
  // Um diálogo serve a lista inteira: o app diz quando abrir e qual pedido mostrar.
  const [open, setOpen] = useState(false);
  // O pedido fica depois de fechar, para o título não trocar durante a saída.
  const [order, setOrder] = useState(orders[0]);
  return (
    <>
      <ul className="w-full max-w-md divide-y divide-border rounded-lg border border-border">
        {orders.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0">
              <span className="block text-body tabular-nums">Pedido {item.id}</span>
              <span className="text-meta text-muted-foreground">{item.customer}</span>
            </span>
            <Button
              variant="tonal"
              color="primary"
              size="sm"
              aria-label={`Ver o pedido ${item.id}`}
              onClick={() => {
                setOrder(item);
                setOpen(true);
              }}
            >
              Ver
            </Button>
          </li>
        ))}
      </ul>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={`Pedido ${order.id}`}
        description={order.customer}
        actions={({ close }) => (
          <Button variant="flat" color="primary" onClick={close}>
            Entendi
          </Button>
        )}
      >
        <p className="text-body">
          <span className="tabular-nums">{formatCount(order.items)}</span> itens, no total de{" "}
          <span className="tabular-nums">{formatNumber("currency", order.total)}</span>. Sai do
          Depósito Centro amanhã.
        </p>
      </Dialog>
    </>
  );
}
```

### Exemplos

#### Excluir cliente com confirm()

Para uma pergunta de sim ou não, `await confirm({ … })` abre a confirmação do kit e resolve `true` ou `false`, sem estado no app. Com `onConfirm`, a caixa espera carregando; se ele rejeitar, mostra o erro do servidor e deixa tentar de novo. Tente excluir a Padaria Trigo Fino.

```tsx title="excluir-cliente.tsx"
import { Button, confirm, toast } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

interface Customer {
  id: string;
  name: string;
  city: string;
  openInvoices: number;
}

const initialCustomers: Customer[] = [
  { id: "c-104", name: "Mercado Boa Safra", city: "Goiânia", openInvoices: 0 },
  { id: "c-117", name: "Padaria Trigo Fino", city: "Anápolis", openInvoices: 2 },
  { id: "c-123", name: "Farmácia Vida Nova", city: "Goiânia", openInvoices: 0 },
];

// A API do app: recusa quem ainda tem fatura em aberto, com o detalhe do servidor.
async function deleteCustomer(customer: Customer) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (customer.openInvoices > 0) {
    // O `detail` vai num `Error` (com pilha): o `errorDetail` do kit o lê do mesmo jeito.
    throw Object.assign(new Error("Cliente com faturas em aberto"), {
      detail: `${customer.name} tem ${customer.openInvoices} faturas em aberto.`,
    });
  }
}

function DeleteCustomer() {
  const [customers, setCustomers] = useState(initialCustomers);

  async function remove(customer: Customer) {
    // Com `onConfirm`, a caixa espera carregando; se ele rejeitar, mostra o erro e fica aberta.
    const deleted = await confirm({
      title: `Excluir ${customer.name}?`,
      description: "O cadastro e o histórico de pedidos saem. Não dá para desfazer.",
      confirmLabel: "Excluir cliente",
      destructive: true,
      onConfirm: () => deleteCustomer(customer),
    });
    if (!deleted) return;
    setCustomers((current) => current.filter((item) => item.id !== customer.id));
    toast.success(`${customer.name} excluído`);
  }

  return (
    <ul className="w-full max-w-md divide-y divide-border rounded-lg border border-border">
      {customers.map((customer) => (
        <li key={customer.id} className="flex items-center justify-between gap-3 px-4 py-3">
          <span className="min-w-0">
            <span className="block text-body">{customer.name}</span>
            <span className="text-meta text-muted-foreground">{customer.city}</span>
          </span>
          <Button
            variant="text"
            color="destructive"
            size="icon"
            aria-label={`Excluir ${customer.name}`}
            onClick={() => remove(customer)}
          >
            <Trash2Icon aria-hidden />
          </Button>
        </li>
      ))}
      {customers.length === 0 && (
        <li className="px-4 py-6 text-center text-meta text-muted-foreground">
          Nenhum cliente na lista.
        </li>
      )}
    </ul>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Percorre os campos e os botões, presos no diálogo. |
| `Esc` | Fecha; com `persistent` ou carregando, não fecha e pulsa. |
| `Enter` `Espaço` | Na alça do sheet, alterna a tela cheia. |

- O título é o nome acessível do diálogo e a descrição, a descrição acessível; ao fechar, o foco volta ao gatilho.
- O `confirm()` e a `Confirmation` usam o papel `alertdialog`, com o verbo da ação no botão de confirmar.
- No sheet, o foco abre no primeiro campo do corpo, nunca na alça nem no Fechar; aberto pelo toque, fica no sheet, para o teclado virtual não subir sozinho.

## Quando usar e quando não usar

Use para uma tarefa curta que pede foco: editar, escolher, conferir um detalhe.

- Para criar ou editar um registro com validação, use o **FormDialog**.
- Para uma pergunta de sim ou não, use o `confirm()` ou a **Confirmation**.
- Para conteúdo longo ou navegável, faça uma página.

## Veja também

- [FormDialog](https://geminexus.github.io/Reactify/componentes/form-dialog.md)
- [Popover](https://geminexus.github.io/Reactify/componentes/popover.md)
