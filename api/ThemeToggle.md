# ThemeToggle

Botão que troca o tema do app e grava a escolha: sol, lua e, no modo
`cycle`, o tema do aparelho. A página troca com um fade ou abrindo em
círculo a partir do botão. Aceita as props de estilo do `Button`. Pede o
`KitProvider`.

Para outro desenho (um item de menu, um seletor), use o `useTheme`.

```tsx
import { ThemeToggle } from "@geminexus/reactify";
```

## Props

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

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onThemeChange` | `(theme: KitTheme) => void` | Chamado depois de trocar, com a escolha nova. |
| `onSuccessEnd` | `() => void` | Chamado quando o sucesso some, `Timing.success` (padrão 2000 ms) depois de o sucesso aparecer (`success` em `true` e sem `loading`). |

## Slots

- `slots.feedbackEffect`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ButtonFeedbackEffectVars>`

## Partes

- `classNames.prependIcon`
- `classNames.appendIcon`
- `classNames.success`
- `classNames.feedbackContent`
- `classNames.feedbackEffect`
- `classNames.spinner`

Tipos do kit citados: [ButtonClassState](https://geminexus.github.io/Reactify/api/tipos/ButtonClassState.md), [ButtonFeedback](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedback.md), [ButtonFeedbackEffectVars](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedbackEffectVars.md), [ButtonPart](https://geminexus.github.io/Reactify/api/tipos/ButtonPart.md), [ButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotProps.md), [ButtonSlotVars](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotVars.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [KitTheme](https://geminexus.github.io/Reactify/api/tipos/KitTheme.md), [KitVariant](https://geminexus.github.io/Reactify/api/tipos/KitVariant.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [ThemeTransition](https://geminexus.github.io/Reactify/api/tipos/ThemeTransition.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ThemeToggle.json](https://geminexus.github.io/Reactify/api/ThemeToggle.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
