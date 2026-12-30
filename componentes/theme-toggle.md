# ThemeToggle

Botão que troca o tema do app entre claro e escuro (ou segue o aparelho) e grava a escolha. A página troca com um fade ou abrindo em círculo a partir do botão.

```tsx
import { ThemeToggle } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `mode` | `"toggle" \| "cycle"` | `"toggle"` | `toggle` alterna claro e escuro; `cycle` passa por claro, escuro e sistema (o tema do aparelho). Padrão: `"toggle"`. |
| `transition` | `ThemeTransition` | `"fade"` | Como a página troca de tema: `fade`, `circle` (o tema novo abre em círculo a partir do botão) ou `none`. Sem suporte do navegador, ou no movimento reduzido, a troca é direta. Padrão: `"fade"`. |
| `variant` | `KitVariant` | `"text"` | O estilo do botão. |
| `aria-label` | `string` | — | O nome acessível. Padrão: a ação que o clique faz ("Mudar para o tema escuro"). |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do botão. |
| `className` | `string` | — | Classes extras no botão; vencem as do kit no merge. |
| `color` | `KitColor` | `"neutral"` | Papel da ação: um tom do kit ou uma cor livre. `primary` para a ação principal; `destructive` apaga ou interrompe (sempre com ícone e texto). Padrão: `neutral`. |
| `classNames` | `ClassNames<ButtonPart, ButtonClassState>` | — | Classes por parte (`buttonParts`); somam às do kit e às dos padrões. Cada parte aceita texto ou função do estado (`ButtonClassState`): `{ spinner: ({ loading }) => (loading ? "text-primary" : undefined) }`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `slots` | `Slots<ButtonSlotVars>` | — | Conteúdo trocável por parte (`ButtonSlotVars`): `feedbackEffect`, a camada de efeito de cada disparo do `feedback`. @example slots={{ feedbackEffect: ({ reducedMotion, done }) => (reducedMotion ? null : <Burst onEnd={done} />) }} |
| `disabled` | `boolean \| string` | — | Bloqueia a ação. Texto não vazio é o motivo: o botão segue desabilitado, mas focável, e o motivo abre num tooltip (mouse, foco e toque) e vira a descrição acessível. Prefira o motivo a um botão mudo sempre que a pessoa puder resolver o bloqueio ("Sem estoque no depósito"). Com motivo, o Button renderiza um irmão `sr-only` (a descrição) ao lado do `<button>`. Evite pais sensíveis à posição dos filhos (`ButtonGroup`, `last:`, `space-x-*`): o irmão conta como filho. |
| `slotProps` | `SlotProps<ButtonSlotProps>` | — | Props das subpeças do kit (`ButtonSlotProps`): `tooltip`, a dica do motivo do desabilitado. Somam às do kit e às dos padrões (`KitDefaults`, chave `Button`); a instância vence. @example <Button disabled="Sem estoque" slotProps={{ tooltip: { side: "bottom" } }}>Vender</Button> |
| `href` | `` | — |  |
| `feedback` | `ButtonFeedback` | — | Retorno a cada disparo (`ButtonFeedback`): a vibração (`haptic`), a animação `pop` do kit e as portas da animação do app: o `data-feedback` da raiz (`odd`/`even`, alternado), a parte `feedbackContent` (remonta a cada disparo) e o `slots.feedbackEffect`. Nunca dispara na montagem. Roda depois do `onClick`; o `event.preventDefault()` nele cancela o disparo. @example <Button size="icon" variant="text" aria-label="Favoritar" defaultPressed={false} pressedIcon={<HeartIcon fill="currentColor" aria-hidden />} feedback={{ haptic: "tap", animation: "pop" }}><HeartIcon aria-hidden /></Button> |
| `loadingVariant` | `"spinner" \| "border"` | `"spinner"` | Como o `loading` aparece. `spinner`: o indicador girando, como descrito em `loading`. `border`: um traço percorre a borda do botão e o conteúdo fica como está, à vista; o botão segue bloqueado, focável e com `aria-busy`. Para a ação cujo rótulo precisa continuar legível enquanto corre. Padrão: `spinner`. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onThemeChange` | `(theme: KitTheme) => void` | Chamado depois de trocar, com a escolha nova. |
| `onSuccessEnd` | `() => void` | Chamado quando o sucesso some, `Timing.success` (padrão 2000 ms) depois de o sucesso aparecer (`success` em `true` e sem `loading`). |

### Slots

- `slots.feedbackEffect`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ButtonFeedbackEffectVars>`

### Partes

- `classNames.prependIcon`
- `classNames.appendIcon`
- `classNames.success`
- `classNames.feedbackContent`
- `classNames.feedbackEffect`
- `classNames.spinner`

Tipos do kit citados: [ButtonClassState](https://geminexus.github.io/Reactify/api/tipos/ButtonClassState.md), [ButtonFeedback](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedback.md), [ButtonFeedbackEffectVars](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedbackEffectVars.md), [ButtonPart](https://geminexus.github.io/Reactify/api/tipos/ButtonPart.md), [ButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotProps.md), [ButtonSlotVars](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotVars.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [KitTheme](https://geminexus.github.io/Reactify/api/tipos/KitTheme.md), [KitVariant](https://geminexus.github.io/Reactify/api/tipos/KitVariant.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [ThemeTransition](https://geminexus.github.io/Reactify/api/tipos/ThemeTransition.md).

## Guia

### Props

#### Alternar ou passar pelos três

`mode` é `"toggle"`, `"cycle"` (padrão `"toggle"`). `toggle` alterna claro e escuro a partir do tema que está na tela. `cycle` passa por claro, escuro e o tema do aparelho, e o ícone mostra a escolha em vigor. O nome acessível diz o que o próximo clique faz.

```tsx title="modos.tsx"
import { ThemeToggle, useTheme } from "@geminexus/reactify";

const themeNames = { light: "claro", dark: "escuro", system: "o do aparelho" } as const;

function Modes() {
  // `theme` é a escolha; `resolvedTheme`, o tema que está na tela.
  const { theme, resolvedTheme } = useTheme();
  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-5">
        <div className="flex items-center gap-3">
          <ThemeToggle variant="outlined" />
          <div className="flex flex-col">
            <code className="font-mono text-meta">mode="toggle"</code>
            <span className="text-meta text-muted-foreground">Claro e escuro</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle mode="cycle" variant="outlined" />
          <div className="flex flex-col">
            <code className="font-mono text-meta">mode="cycle"</code>
            <span className="text-meta text-muted-foreground">Claro, escuro e o do aparelho</span>
          </div>
        </div>
      </div>
      <p className="text-ui text-muted-foreground" role="status">
        Escolha: {themeNames[theme]}. Na tela: {themeNames[resolvedTheme]}.
      </p>
    </div>
  );
}
```

#### Como a página troca

`transition` é `"none"`, `"fade"`, `"circle"` (padrão `"fade"`). Em `circle`, o tema novo abre em círculo a partir do centro do botão. A troca usa as View Transitions do navegador: sem suporte, ou com o movimento reduzido ligado no sistema, o tema troca na hora.

```tsx title="transicoes.tsx"
import { ThemeToggle } from "@geminexus/reactify";

import { OrdersPanel } from "./tela";

const transitions = [
  { value: "fade", text: "A tela nova aparece por cima" },
  { value: "circle", text: "Abre em círculo a partir do botão" },
  { value: "none", text: "Troca na hora" },
] as const;

function Transitions() {
  return (
    <div className="bg-background">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-5 p-6 pb-2">
        {transitions.map((transition) => (
          <div key={transition.value} className="flex items-center gap-3">
            <ThemeToggle
              transition={transition.value}
              variant="outlined"
              aria-label={`Trocar o tema com a transição ${transition.value}`}
            />
            <div className="flex flex-col">
              <code className="font-mono text-meta">{transition.value}</code>
              <span className="text-meta text-muted-foreground">{transition.text}</span>
            </div>
          </div>
        ))}
      </div>
      <OrdersPanel />
    </div>
  );
}
```

```tsx title="tela.tsx"
import { Card, Chip, useFormat } from "@geminexus/reactify";
import { StoreIcon } from "lucide-react";

const orders = [
  { id: "4827", customer: "Mercado Bom Preço", total: 1289.5, status: "Em transporte" },
  { id: "4821", customer: "Livraria do Bairro", total: 342.8, status: "Separado" },
  { id: "4809", customer: "Empório Vida Plena", total: 2075.4, status: "Entregue" },
] as const;

const statusColors = {
  "Em transporte": "progress",
  Separado: "warning",
  Entregue: "success",
} as const;

/** A marca da loja, para a barra. */
export function Brand() {
  return (
    <>
      <StoreIcon aria-hidden className="size-5 text-primary" />
      Loja Aurora
    </>
  );
}

/** Um pedaço de tela com cor, texto e selo, para a troca de tema aparecer. */
export function OrdersPanel() {
  const { formatNumber } = useFormat();
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4 p-4">
      {orders.map((order) => (
        <Card key={order.id} title={`Pedido #${order.id}`} subtitle={order.customer}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-ui font-medium tabular-nums">
              {formatNumber("currency", order.total)}
            </span>
            <Chip variant="tonal" color={statusColors[order.status]} density="compact">
              {order.status}
            </Chip>
          </div>
        </Card>
      ))}
    </div>
  );
}
```

#### Estilo do Button

A peça é um `Button` só ícone: aceita `variant`, `color`, `rounded`, `className` e as outras props de estilo dele. Sem `variant`, o botão é `text`.

```tsx title="estilos.tsx"
import { ThemeToggle } from "@geminexus/reactify";

const variants = ["text", "outlined", "tonal", "flat"] as const;

function Styles() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-4 p-6">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-col items-center gap-2">
          <ThemeToggle
            variant={variant}
            color={variant === "flat" ? "primary" : "neutral"}
            aria-label={`Trocar o tema (${variant})`}
          />
          <code className="font-mono text-meta text-muted-foreground">{variant}</code>
        </div>
      ))}
    </div>
  );
}
```

### Exemplos

#### Na barra do app

O lugar comum: entre as ações da `AppBar`, antes da ação principal. A escolha fica gravada no navegador e volta na próxima visita.

```tsx title="na-barra.tsx"
import { AppBar, Button, ThemeToggle } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";

import { Brand, OrdersPanel } from "./tela";

function ThemeToggleInAppBar() {
  return (
    <div className="h-full bg-background">
      <AppBar
        brand={<Brand />}
        title="Pedidos"
        actions={
          <>
            {/* Só o ícone, antes da ação principal: o tema não disputa com ela. */}
            <ThemeToggle />
            <Button
              variant="flat"
              color="primary"
              size={{ mobile: "icon" }}
              aria-label="Novo pedido"
              prependIcon={<PlusIcon aria-hidden />}
            >
              Novo pedido
            </Button>
          </>
        }
      />
      <OrdersPanel />
    </div>
  );
}
```

```tsx title="tela.tsx"
import { Card, Chip, useFormat } from "@geminexus/reactify";
import { StoreIcon } from "lucide-react";

const orders = [
  { id: "4827", customer: "Mercado Bom Preço", total: 1289.5, status: "Em transporte" },
  { id: "4821", customer: "Livraria do Bairro", total: 342.8, status: "Separado" },
  { id: "4809", customer: "Empório Vida Plena", total: 2075.4, status: "Entregue" },
] as const;

const statusColors = {
  "Em transporte": "progress",
  Separado: "warning",
  Entregue: "success",
} as const;

/** A marca da loja, para a barra. */
export function Brand() {
  return (
    <>
      <StoreIcon aria-hidden className="size-5 text-primary" />
      Loja Aurora
    </>
  );
}

/** Um pedaço de tela com cor, texto e selo, para a troca de tema aparecer. */
export function OrdersPanel() {
  const { formatNumber } = useFormat();
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4 p-4">
      {orders.map((order) => (
        <Card key={order.id} title={`Pedido #${order.id}`} subtitle={order.customer}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-ui font-medium tabular-nums">
              {formatNumber("currency", order.total)}
            </span>
            <Chip variant="tonal" color={statusColors[order.status]} density="compact">
              {order.status}
            </Chip>
          </div>
        </Card>
      ))}
    </div>
  );
}
```

#### Outro desenho: seletor nas configurações

Para um seletor com as três opções à vista, ou um item de menu, use o `useTheme`: `theme` é a escolha e `setTheme(tema, { transition, origin })` troca com a mesma transição do botão (`origin` é o ponto de onde o círculo abre).

```tsx title="seletor-de-aparencia.tsx"
import { ButtonToggle, Card, useTheme, type KitTheme } from "@geminexus/reactify";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import type { ReactNode } from "react";

const options: { value: KitTheme; label: string; icon: ReactNode }[] = [
  { value: "light", label: "Claro", icon: <SunIcon aria-hidden /> },
  { value: "dark", label: "Escuro", icon: <MoonIcon aria-hidden /> },
  { value: "system", label: "Do aparelho", icon: <MonitorIcon aria-hidden /> },
];

function AppearanceSetting() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="p-6">
      <Card
        title="Aparência"
        subtitle="Vale neste navegador. Em “Do aparelho”, o app acompanha o sistema."
        className="w-full max-w-md"
      >
        <ButtonToggle
          label="Tema do app"
          items={options}
          value={[theme]}
          mandatory
          // O `setTheme` aceita a mesma transição do `ThemeToggle`.
          onValueChange={([value]) => {
            const next = options.find((option) => option.value === value);
            if (next) setTheme(next.value, { transition: "fade" });
          }}
        />
      </Card>
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Enter` `Espaço` | Troca o tema. |

- É um botão só ícone cujo nome é a ação do próximo clique (“Mudar para o tema escuro”), no idioma do `KitProvider`; `aria-label` troca o texto.
- Com o movimento reduzido ligado no sistema, a troca é direta, sem fade nem círculo.
- No servidor e antes de hidratar, o botão desenha o tema claro; a escolha gravada entra no navegador.
- Os dois temas do kit passam AA: a troca não muda a leitura, só a preferência de quem usa.

## Quando usar e quando não usar

Use para dar a troca de tema em um clique: na barra do app, no rodapé de uma landing page, no menu da conta.

- Para um seletor com as três opções à vista (claro, escuro, do aparelho), monte com o `useTheme` e o **ButtonToggle**.
- Para um trecho da tela em outro tema, sem trocar o app, use o `ThemeScope`.
- Pede o **KitProvider** num ancestral: é ele que guarda e grava o tema.

## Veja também

- [KitProvider](https://geminexus.github.io/Reactify/componentes/kit-provider.md)
- [AppBar](https://geminexus.github.io/Reactify/componentes/app-bar.md)
- [Button](https://geminexus.github.io/Reactify/componentes/button.md)
