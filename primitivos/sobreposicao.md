# Sobreposição

As camadas sobre a página, por partes e sobre o Base UI: diálogos, painéis, menus e dicas, cada uma num portal. No uso comum, prefira o [Dialog](https://geminexus.github.io/Reactify/componentes/dialog.md), o [Popover](https://geminexus.github.io/Reactify/componentes/popover.md) e o [Tooltip](https://geminexus.github.io/Reactify/componentes/tooltip.md) do kit.

## Dialog

O diálogo modal montado por partes. O `DialogClose` com `render` vira qualquer botão que fecha.

```tsx
import { Dialog, DialogTrigger, DialogContent, DialogFooter, DialogClose } from "@geminexus/reactify/primitives";
```

```tsx title="editar-cliente.tsx"
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
} from "@geminexus/reactify/primitives";

function EditarCliente() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Editar cliente</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar cliente</DialogTitle>
          <DialogDescription>Papelaria Modelo, cliente desde 2021.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="cliente-email">E-mail de cobrança</Label>
          <Input id="cliente-email" type="email" defaultValue="financeiro@papelariamodelo.com.br" />
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancelar</DialogClose>
          <DialogClose render={<Button />}>Salvar</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

### Dialog

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### DialogTrigger

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### DialogContent

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `showCloseButton` | `boolean` | `true` |  |
| `classNames` | `ClassNames<DialogContentPart>` | — | Classes do elemento interno (`dialogContentParts`): o fundo. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `classNames.backdrop`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DialogContentPart](https://geminexus.github.io/Reactify/api/tipos/DialogContentPart.md).

### DialogFooter

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `showCloseButton` | `boolean` | `false` |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### DialogClose

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## AlertDialog

Pede uma decisão e não fecha com clique fora. A ação não fecha sozinha: o app fecha depois de concluir.

```tsx
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogAction, AlertDialogCancel } from "@geminexus/reactify/primitives";
```

```tsx title="cancelar-pedido.tsx"
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from "@geminexus/reactify/primitives";

function CancelarPedido() {
  const [open, setOpen] = useState(false);
  const [cancelado, setCancelado] = useState(false);

  return (
    <div className="flex items-center gap-3">
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger render={<Button variant="outline" disabled={cancelado} />}>
          Cancelar pedido
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar o pedido 1042?</AlertDialogTitle>
            <AlertDialogDescription>
              O estoque dos 3 itens volta para o depósito e o cliente recebe um aviso por e-mail.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            {/* A ação não fecha sozinha: o app fecha depois de concluir. */}
            <AlertDialogAction
              color="destructive"
              onClick={() => {
                setCancelado(true);
                setOpen(false);
              }}
            >
              Cancelar pedido
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {cancelado && <span className="text-sm text-muted-foreground">Pedido 1042 cancelado.</span>}
    </div>
  );
}
```

### AlertDialog

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### AlertDialogTrigger

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### AlertDialogContent

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `size` | `"default" \| "sm"` | `"default"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### AlertDialogAction

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `KitVariant` | `"outlined"` | Estilo da superfície (vocabulário do kit). `outlined`: as ações comuns. `flat`: a ação principal da área, uma por vez. `text`: ação discreta em barra ou linha. `tonal`: destaque suave. `plain`: navegação dentro do texto, com o sublinhado da marca. `solo`: fundo neutro sem borda, com o `color` só no texto e no ícone. Padrão: `outlined`. |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do botão. |
| `children` | `ReactNode` | — | Conteúdo do botão: o rótulo. |
| `className` | `string` | — | Classes extras no botão; vencem as do kit no merge. |
| `color` | `KitColor` | `"neutral"` | Papel da ação: um tom do kit ou uma cor livre. `primary` para a ação principal; `destructive` apaga ou interrompe (sempre com ícone e texto). Padrão: `neutral`. |
| `classNames` | `ClassNames<ButtonPart, ButtonClassState>` | — | Classes por parte (`buttonParts`); somam às do kit e às dos padrões. Cada parte aceita texto ou função do estado (`ButtonClassState`): `{ spinner: ({ loading }) => (loading ? "text-primary" : undefined) }`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `prependIcon` | `ReactNode` | — | Ícone antes do rótulo. Decorativo: fica fora do nome acessível. |
| `appendIcon` | `ReactNode` | — | Ícone depois do rótulo. Decorativo: fica fora do nome acessível. |
| `slots` | `Slots<ButtonSlotVars>` | — | Conteúdo trocável por parte (`ButtonSlotVars`): `feedbackEffect`, a camada de efeito de cada disparo do `feedback`. @example slots={{ feedbackEffect: ({ reducedMotion, done }) => (reducedMotion ? null : <Burst onEnd={done} />) }} |
| `loading` | `boolean` | — | Em andamento: bloqueia novos cliques sem tirar o foco do botão. Só o `prependIcon` (ou um `<svg>` que seja filho direto) cede o lugar ao indicador; sem ele, o indicador cobre o conteúdo, que fica transparente no lugar, e a largura e o nome acessível não mudam. Em `text` e `plain` sem ícone, que não têm caixa, o indicador entra antes do rótulo, que continua visível. O rótulo fica o mesmo enquanto carrega: trocar o texto ("Salvar" → "Salvando") muda a largura do botão. O indicador e o `aria-busy` dizem que a ação está em andamento; o resultado se anuncia depois (`success` ou o erro da tela). |
| `disabled` | `boolean \| string` | — | Bloqueia a ação. Texto não vazio é o motivo: o botão segue desabilitado, mas focável, e o motivo abre num tooltip (mouse, foco e toque) e vira a descrição acessível. Prefira o motivo a um botão mudo sempre que a pessoa puder resolver o bloqueio ("Sem estoque no depósito"). Com motivo, o Button renderiza um irmão `sr-only` (a descrição) ao lado do `<button>`. Evite pais sensíveis à posição dos filhos (`ButtonGroup`, `last:`, `space-x-*`): o irmão conta como filho. |
| `success` | `boolean` | — | A ação terminou bem: o conteúdo dá lugar ao ✓ e ao `successLabel` (no `size="icon"`, só o ✓; o `aria-label` continua sendo o nome), e o rótulo é anunciado ao leitor de tela. O sucesso volta sozinho ao normal depois de `Timing.success` (padrão 2000 ms) e chama o `onSuccessEnd`. Para um novo sucesso, o app passa `success` a `false` e depois a `true`: um novo ciclo de `loading` com `success` parado em `true` não o mostra de novo. Montar já com `true` mostra o sucesso, mas não anuncia (o sucesso veio antes do botão existir). `loading` vence se os dois vierem, e o tempo só conta depois. O anúncio sai pela região viva única do kit (`useAnnounce`), sem nó extra ao lado do `<button>`. Passe `success={false}` desde a montagem, nunca `undefined` até o sucesso: a prop presente liga o estado, com as camadas normal e de sucesso sempre montadas na mesma célula (a maior define a largura, que não muda na troca nem na volta). Ir de `undefined` para `true` remonta o conteúdo e a largura salta (o anúncio sai igual). |
| `slotProps` | `SlotProps<ButtonSlotProps>` | — | Props das subpeças do kit (`ButtonSlotProps`): `tooltip`, a dica do motivo do desabilitado. Somam às do kit e às dos padrões (`KitDefaults`, chave `Button`); a instância vence. @example <Button disabled="Sem estoque" slotProps={{ tooltip: { side: "bottom" } }}>Vender</Button> |
| `href` | `` | — |  |
| `pressed` | `boolean` | — | Botão de alternância (favoritar, seguir, silenciar), controlado: marcado ou não. Com `pressed`, `defaultPressed` ou `onPressedChange`, o botão ganha `aria-pressed` e `data-pressed` e o clique alterna o estado (o `onClick` roda antes; `event.preventDefault()` nele não alterna). Marcado, o `outlined` e o `text` ganham o fundo `tonal` da cor, e o `tonal`, o `flat`; o `flat` e o `plain` ficam como estão (use o `pressedIcon`). O rótulo não muda: o estado sai do `aria-pressed`. @example <Button size="icon" variant="text" aria-label="Favoritar" defaultPressed={false} pressedIcon={<HeartIcon fill="currentColor" aria-hidden />}><HeartIcon aria-hidden /></Button> |
| `feedback` | `ButtonFeedback` | — | Retorno a cada disparo (`ButtonFeedback`): a vibração (`haptic`), a animação `pop` do kit e as portas da animação do app: o `data-feedback` da raiz (`odd`/`even`, alternado), a parte `feedbackContent` (remonta a cada disparo) e o `slots.feedbackEffect`. Nunca dispara na montagem. Roda depois do `onClick`; o `event.preventDefault()` nele cancela o disparo. @example <Button size="icon" variant="text" aria-label="Favoritar" defaultPressed={false} pressedIcon={<HeartIcon fill="currentColor" aria-hidden />} feedback={{ haptic: "tap", animation: "pop" }}><HeartIcon aria-hidden /></Button> |
| `block` | `Responsive<boolean>` | — | Ocupa a largura toda do contêiner (`w-full`). Aceita valor por breakpoint, resolvido por CSS (sem esperar a hidratação): `block={{ mobile: true }}` é a largura toda só no celular, como no rodapé de um formulário. |
| `loadingVariant` | `"spinner" \| "border"` | `"spinner"` | Como o `loading` aparece. `spinner`: o indicador girando, como descrito em `loading`. `border`: um traço percorre a borda do botão e o conteúdo fica como está, à vista; o botão segue bloqueado, focável e com `aria-busy`. Para a ação cujo rótulo precisa continuar legível enquanto corre. Padrão: `spinner`. |
| `successLabel` | `string` | — | Rótulo curto do sucesso. Padrão: o `saved` das mensagens do kit ("Salvo"). |
| `defaultPressed` | `boolean` | — | Estado inicial da alternância, sem controlar. Ver `pressed`. |
| `pressedIcon` | `ReactNode` | — | O ícone do estado marcado (o coração cheio): toma o lugar do `prependIcon` (ou, sem ele, do `appendIcon`; no `size="icon"` sem os dois, do conteúdo). Sem ícone nenhum, entra antes do rótulo. |
| `size` | `"sm" \| "md" \| "lg"` | — |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onSuccessEnd` | `() => void` | Chamado quando o sucesso some, `Timing.success` (padrão 2000 ms) depois de o sucesso aparecer (`success` em `true` e sem `loading`). |
| `onPressedChange` | `(pressed: boolean) => void` | Chamado a cada alternância pedida, com o estado novo. |

#### Slots

- `slots.feedbackEffect`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ButtonFeedbackEffectVars>`

#### Partes

- `classNames.prependIcon`
- `classNames.appendIcon`
- `classNames.success`
- `classNames.feedbackContent`
- `classNames.feedbackEffect`
- `classNames.spinner`

Tipos do kit citados: [ButtonClassState](https://geminexus.github.io/Reactify/api/tipos/ButtonClassState.md), [ButtonFeedback](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedback.md), [ButtonFeedbackEffectVars](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedbackEffectVars.md), [ButtonPart](https://geminexus.github.io/Reactify/api/tipos/ButtonPart.md), [ButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotProps.md), [ButtonSlotVars](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotVars.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [KitVariant](https://geminexus.github.io/Reactify/api/tipos/KitVariant.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

### AlertDialogCancel

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `KitVariant` | `"outlined"` | Estilo da superfície (vocabulário do kit). `outlined`: as ações comuns. `flat`: a ação principal da área, uma por vez. `text`: ação discreta em barra ou linha. `tonal`: destaque suave. `plain`: navegação dentro do texto, com o sublinhado da marca. `solo`: fundo neutro sem borda, com o `color` só no texto e no ícone. Padrão: `outlined`. |
| `color` | `KitColor` | `"neutral"` | Papel da ação: um tom do kit ou uma cor livre. `primary` para a ação principal; `destructive` apaga ou interrompe (sempre com ícone e texto). Padrão: `neutral`. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitVariant](https://geminexus.github.io/Reactify/api/tipos/KitVariant.md).

## Sheet

Um painel que desliza de uma borda (`side`), para filtros ou o detalhe de um registro.

```tsx
import { Sheet, SheetTrigger, SheetContent, SheetClose } from "@geminexus/reactify/primitives";
```

```tsx title="filtros.tsx"
import {
  Button,
  Checkbox,
  Label,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@geminexus/reactify/primitives";
import { ListFilterIcon } from "lucide-react";

const situacoes = [
  { id: "em-aberto", label: "Em aberto", total: 14 },
  { id: "vencidas", label: "Vencidas", total: 3 },
  { id: "pagas", label: "Pagas", total: 52 },
];

function FiltrosDeFaturas() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>
        <ListFilterIcon data-icon="inline-start" aria-hidden />
        Filtros
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Filtrar faturas</SheetTitle>
          <SheetDescription>Escolha as situações que entram na lista.</SheetDescription>
        </SheetHeader>
        <fieldset className="grid gap-3 px-4">
          <legend className="sr-only">Situação</legend>
          {situacoes.map((situacao) => (
            <Label key={situacao.id} className="font-normal">
              <Checkbox defaultChecked={situacao.id !== "pagas"} />
              {situacao.label}
              <span className="ml-auto text-muted-foreground tabular-nums">{situacao.total}</span>
            </Label>
          ))}
        </fieldset>
        <SheetFooter>
          <SheetClose render={<Button />}>Aplicar filtros</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
```

### Sheet

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### SheetTrigger

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### SheetContent

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"right"` |  |
| `showCloseButton` | `boolean` | `true` |  |
| `classNames` | `ClassNames<SheetContentPart>` | — | Classes do elemento interno (`sheetContentParts`): o fundo. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `classNames.backdrop`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [SheetContentPart](https://geminexus.github.io/Reactify/api/tipos/SheetContentPart.md).

### SheetClose

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Drawer

Uma gaveta que segue o dedo e fecha ao arrastar; `showSwipeHandle` mostra a alça. O [Dialog do kit](https://geminexus.github.io/Reactify/componentes/dialog.md) já vira gaveta no celular.

```tsx
import { Drawer, DrawerTrigger, DrawerContent, DrawerClose } from "@geminexus/reactify/primitives";
```

```tsx title="resumo-do-pedido.tsx"
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@geminexus/reactify/primitives";

const itens = [
  { produto: "Caderno espiral A4", quantidade: 4, total: "R$ 95,60" },
  { produto: "Caneta gel azul (caixa)", quantidade: 2, total: "R$ 63,80" },
  { produto: "Grampeador de mesa", quantidade: 1, total: "R$ 125,00" },
];

function ResumoDoPedido() {
  return (
    <Drawer showSwipeHandle>
      <DrawerTrigger render={<Button variant="outline" />}>Resumo do pedido</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Pedido 1042</DrawerTitle>
          <DrawerDescription>
            3 itens · R$ 284,40. Arraste para baixo para fechar.
          </DrawerDescription>
        </DrawerHeader>
        <ul className="grid gap-2 px-4 text-sm">
          {itens.map((item) => (
            <li key={item.produto} className="flex justify-between gap-4">
              <span>
                {item.quantidade}× {item.produto}
              </span>
              <span className="tabular-nums">{item.total}</span>
            </li>
          ))}
        </ul>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Fechar</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
```

### Drawer

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `showSwipeHandle` | `boolean` | `false` |  |

Repassa também as props do @base-ui/react.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### DrawerTrigger

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### DrawerContent

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `classNames` | `ClassNames<DrawerContentPart>` | — | Classes do elemento interno (`drawerContentParts`): o fundo. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `classNames.backdrop`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DrawerContentPart](https://geminexus.github.io/Reactify/api/tipos/DrawerContentPart.md).

### DrawerClose

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Popover

Um balão preso ao gatilho, que abre no clique e aceita conteúdo com foco.

```tsx
import { Popover, PopoverTrigger, PopoverContent } from "@geminexus/reactify/primitives";
```

```tsx title="prazo-de-entrega.tsx"
import {
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@geminexus/reactify/primitives";
import { TruckIcon } from "lucide-react";

function PrazoDeEntrega() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        <TruckIcon data-icon="inline-start" aria-hidden />
        Prazo de entrega
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>3 dias úteis</PopoverTitle>
          <PopoverDescription>
            Contados a partir da confirmação do pagamento. Entregas para Belo Horizonte saem do
            Depósito Centro.
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}
```

### Popover

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### PopoverTrigger

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### PopoverContent

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Tooltip

Uma dica curta no mouse e no foco. Botão só de ícone leva `aria-label`: a dica não substitui o nome.

```tsx
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@geminexus/reactify/primitives";
```

```tsx title="frete.tsx"
import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@geminexus/reactify/primitives";
import { InfoIcon } from "lucide-react";

function SobreOFrete() {
  return (
    <div className="flex items-center gap-1 text-sm">
      Frete: R$ 18,90
      <Tooltip>
        <TooltipTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label="Sobre o frete" />}
        >
          <InfoIcon aria-hidden />
        </TooltipTrigger>
        <TooltipContent>Frete grátis em pedidos acima de R$ 200,00</TooltipContent>
      </Tooltip>
    </div>
  );
}
```

### Tooltip

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### TooltipTrigger

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### TooltipContent

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `classNames` | `ClassNames<TooltipContentPart>` | — | Classes de elemento interno que não é parte exportada (`tooltipContentParts`): a seta. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `classNames.arrow`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [TooltipContentPart](https://geminexus.github.io/Reactify/api/tipos/TooltipContentPart.md).

### TooltipProvider

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## DropdownMenu

Um menu de escolha no clique, com grupos, itens de rádio e de caixa e submenus.

```tsx
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuCheckboxItem } from "@geminexus/reactify/primitives";
```

```tsx title="ordenar-produtos.tsx"
import { useState } from "react";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@geminexus/reactify/primitives";
import { ArrowDownUpIcon } from "lucide-react";

const ordens = [
  { value: "recentes", label: "Mais recentes" },
  { value: "preco", label: "Menor preço" },
  { value: "estoque", label: "Maior estoque" },
];

function OrdenarProdutos() {
  const [ordem, setOrdem] = useState("recentes");
  const [soComEstoque, setSoComEstoque] = useState(true);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        <ArrowDownUpIcon data-icon="inline-start" aria-hidden />
        {ordens.find((item) => item.value === ordem)?.label}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Ordenar produtos</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={ordem} onValueChange={setOrdem}>
            {ordens.map((item) => (
              <DropdownMenuRadioItem key={item.value} value={item.value}>
                {item.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={soComEstoque} onCheckedChange={setSoComEstoque}>
          Só com estoque
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### DropdownMenu

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### DropdownMenuTrigger

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### DropdownMenuContent

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### DropdownMenuItem

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `inset` | `boolean` | — |  |
| `variant` | `"default" \| "destructive"` | `"default"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### DropdownMenuRadioGroup

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### DropdownMenuCheckboxItem

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `inset` | `boolean` | — |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## ContextMenu

O menu do clique direito ou do toque longo numa área, com os itens do `DropdownMenu`.

```tsx
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from "@geminexus/reactify/primitives";
```

```tsx title="fatura.tsx"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@geminexus/reactify/primitives";
import { CopyIcon, DownloadIcon, SendIcon, Trash2Icon } from "lucide-react";

function MenuDaFatura() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="grid w-full max-w-xs gap-1 rounded-lg border border-dashed p-4 text-sm">
        <span className="font-medium">Fatura 2025-0318</span>
        <span className="text-muted-foreground">
          Clique com o botão direito, ou toque e segure, para ver as ações.
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem>
          <DownloadIcon aria-hidden />
          Baixar PDF
        </ContextMenuItem>
        <ContextMenuItem>
          <SendIcon aria-hidden />
          Reenviar ao cliente
        </ContextMenuItem>
        <ContextMenuItem>
          <CopyIcon aria-hidden />
          Duplicar
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash2Icon aria-hidden />
          Excluir
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
```

### ContextMenu

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ContextMenuTrigger

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ContextMenuContent

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ContextMenuItem

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `inset` | `boolean` | — |  |
| `variant` | `"default" \| "destructive"` | — |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Command

Uma lista com busca que filtra enquanto se digita, embutida na tela; o `CommandDialog` a abre num diálogo. A [CommandPalette](https://geminexus.github.io/Reactify/componentes/command-palette.md) recebe as ações e abre pelo atalho.

```tsx
import { Command, CommandInput, CommandList, CommandGroup, CommandItem, CommandDialog } from "@geminexus/reactify/primitives";
```

```tsx title="busca-de-produtos.tsx"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@geminexus/reactify/primitives";
import { PackageIcon, UserIcon } from "lucide-react";

const produtos = ["Caderno espiral A4", "Caneta gel azul", "Grampeador de mesa", "Pasta catálogo"];
const clientes = ["Papelaria Modelo", "Mercado Bom Preço"];

function BuscaDeProdutos() {
  return (
    <Command className="w-full max-w-sm border">
      <CommandInput placeholder="Buscar produto ou cliente" />
      <CommandList>
        <CommandEmpty>Nada encontrado.</CommandEmpty>
        <CommandGroup heading="Produtos">
          {produtos.map((produto) => (
            <CommandItem key={produto}>
              <PackageIcon aria-hidden />
              {produto}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Clientes">
          {clientes.map((cliente) => (
            <CommandItem key={cliente}>
              <UserIcon aria-hidden />
              {cliente}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
```

### Command

#### Props

Sem props próprias.

Repassa também as props do cmdk e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### CommandInput

#### Props

Sem props próprias.

Repassa também as props do cmdk e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### CommandList

#### Props

Sem props próprias.

Repassa também as props do cmdk e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### CommandGroup

#### Props

Sem props próprias.

Repassa também as props do cmdk e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### CommandItem

#### Props

Sem props próprias.

Repassa também as props do cmdk e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### CommandDialog

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `title` | `string` | — |  |
| `description` | `string` | — |  |
| `className` | `string` | — |  |
| `showCloseButton` | `boolean` | `false` |  |

Repassa também as props do @base-ui/react.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.
