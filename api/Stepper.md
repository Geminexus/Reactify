# Stepper

Etapas de um fluxo em ordem; o estado vai por ícone e texto, não só por cor.
Com `panel` em alguma etapa, vira assistente: painel da etapa atual e linha
de ações (Voltar, Continuar, Concluir), sem estado no app.

```tsx
import { Stepper } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `steps` (obrigatória) | `ReadonlyArray<StepConfig>` | — | As etapas, na ordem: `id`, título, descrição, ícone, estado, conteúdo e painel opcionais. |
| `value` | `string` | — | `id` da etapa em andamento (controlado); as anteriores contam como concluídas (salvo `done`, `error` e `disabled`). Um `id` inexistente ou desabilitado (aqui ou em `defaultValue`) avisa em dev e mostra a primeira etapa habilitada; sem etapa habilitada, o Stepper não desenha nada. |
| `defaultValue` | `string` | — | Etapa inicial no modo não controlado. Padrão: a primeira etapa habilitada. |
| `clickable` | `boolean \| "visited"` | `false` | Etapas viram botão: `true` todas, `"visited"` só as concluídas (pela posição ou por `done`) e a atual, `false` (padrão) nenhuma. `StepConfig.clickable` vence por etapa. O clique troca a etapa (no controlado, pede por `onValueChange`). |
| `canAdvance` | `(id: string) => boolean \| Promise<boolean>` | — | Validação antes de sair da etapa pelo Continuar (e pelo Concluir): recebe o `id` da atual; `false` segura a etapa. Em `Promise`, o botão fica carregando enquanto ela roda, e outro clique não empilha. Se a `Promise` rejeitar, a etapa fica e o botão volta ao normal; o erro é do app (mostre um toast, por exemplo), e o kit só o registra no `console.error` em dev. |
| `actions` | `boolean` | `true` | Linha de ações do assistente (Voltar, Continuar, Concluir). Padrão `true`; `false` deixa o painel em função conduzir pelos `StepperControls`. |
| `backLabel` | `string` | — | Rótulo do Voltar. Padrão: `messages.stepperBack` ("Voltar"). |
| `nextLabel` | `string` | — | Rótulo do Continuar. Padrão: `messages.stepperNext` ("Continuar"). |
| `finishLabel` | `string` | — | Rótulo do Concluir. Padrão: `messages.stepperFinish` ("Concluir"). |
| `keepMounted` | `boolean \| "visited"` | `"visited"` | Painéis do assistente que ficam montados ao trocar de etapa (o digitado num campo não controlado volta com o Voltar). `"visited"` (padrão): os já abertos; `true`: todos desde o início; `false`: só o da etapa atual. O painel guardado fica `hidden`. |
| `label` | `string` | — | Nome acessível da lista de etapas. |
| `layout` (aceita breakpoint) | `Responsive<StepperLayout>` | `"horizontal"` | `horizontal` (padrão): em linha, com bolinha, título e seta entre as etapas; quando elas não cabem na largura da peça, vira o desenho do `compact` (no servidor e antes da medida, vale o `horizontal`). `compact`: etapas lado a lado com um fio no topo, para espaço apertado; sem espaço, a faixa rola na horizontal, com a ponta esmaecida, e a etapa atual fica à vista. `vertical`: coluna com a linha de ligação entre as bolinhas, o único que empilha. O desenho em vigor sai em `data-layout`. Aceita valor por breakpoint (`{ base: "compact", lg: "vertical" }`), pela tela ou pelo contêiner em volta (cartão, painel). Resolvido por JS, porque troca a estrutura da lista: no servidor vale o da `base`, e a troca acontece na hidratação. |
| `className` | `string` | — | Classes da raiz (margem, padding, largura); a rolagem fica num contêiner interno. |
| `classNames` | `ClassNames<StepperPart>` | — | Classes por parte (`stepperParts`): `step` (cada `li`), `indicator` (a bolinha com o número, o ícone, o ✓ ou o perigo), `label` (o título), `description` (a descrição) e `connector` (o fio entre etapas, incluindo o do topo no `compact`), `head` (a área da etapa, que é o botão quando ela é clicável), `optional` (o "Opcional") e `content` (o `StepConfig.content`). O fio é cheio até a etapa atual, qualquer que seja o estado das etapas antes dela (também depois de uma com erro): a seta do `horizontal`, o fio do topo do `compact` e a linha do `vertical` recebem a mesma classe. No assistente, `header` é o cabeçalho com a lista de etapas, `panel` é a região do painel e `actions`, a linha de botões. A etapa `disabled` com motivo leva `aria-disabled="true"`: é o gancho de estilo dela. |
| `slots` | `StepperSlots` | — | Conteúdo por parte: `indicator` troca o que vai dentro da bolinha (o kit mantém a bolinha), `content` cobre o bloco de texto inteiro (título, descrição, "Opcional" e `content`; o estado lido pelo leitor de tela fica fora dele, com o kit) e `step` cobre a etapa inteira (bolinha, textos e o botão da etapa clicável); o `li`, o fio e o `aria-current` ficam com o kit. Recebe também `onSelect` (o clique do kit, `undefined` se a etapa não é clicável). Chamando o `renderDefault`, o painel do assistente segue nomeado pelo título; sem chamá-lo, é nomeado pelo texto que o app desenha. Em função, recebe `{ index, status, step }` e `renderDefault`. |
| `slotProps` | `SlotProps<StepperSlotProps>` | — | Props das subpeças do kit (`StepperSlotProps`): `tooltip`, a dica do motivo da etapa `disabled` com texto, e `back`, `next` e `finish`, os botões do assistente. @example slotProps={{ tooltip: { side: "bottom" } }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `(id: string) => void` | Pedido de troca de etapa (clique, Continuar, Voltar, `goTo`), nos dois modos. |
| `onFinish` | `() => void \| Promise<unknown>` | Concluir na última etapa; em `Promise`, o botão fica carregando até ela assentar. Se rejeitar, o botão volta ao normal; o erro é do app (mostre um toast, por exemplo), e o kit só o registra no `console.error` em dev. |

## Slots

- `slots.indicator`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<StepSlotVars>`
- `slots.content`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<StepSlotVars>`
- `slots.step`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<StepItemSlotVars>`

## Partes

- `className`
  - `data-layout` (`"horizontal" | "compact" | "vertical"`): O desenho em vigor (no assistente, no cabeçalho): o `layout` resolvido pelo breakpoint, com o `horizontal` que não cabe na largura da peça desenhado como `compact`. No servidor e antes da medida, vale o `layout` pedido.
  - `data-overflow` (`"none" | "collapsed"`): No assistente, o atributo vai no cabeçalho (`stepper-header`), não na raiz. `collapsed`: o `horizontal` não cabe na largura da peça e é desenhado como `compact`. `none`: o desenho pedido cabe (ou o `layout` já é `compact` ou `vertical`).
- `classNames.step`
  - `data-status` (`"done" | "current" | "upcoming" | "error" | "disabled"`): O estado da etapa (`StepStatus`).
- `classNames.indicator`
- `classNames.label`
- `classNames.description`
- `classNames.connector`
- `classNames.head`
- `classNames.optional`
- `classNames.content`
- `classNames.header`
- `classNames.panel`
- `classNames.actions`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [StepConfig](https://geminexus.github.io/Reactify/api/tipos/StepConfig.md), [StepItemSlotVars](https://geminexus.github.io/Reactify/api/tipos/StepItemSlotVars.md), [StepSlotVars](https://geminexus.github.io/Reactify/api/tipos/StepSlotVars.md), [StepperLayout](https://geminexus.github.io/Reactify/api/tipos/StepperLayout.md), [StepperPart](https://geminexus.github.io/Reactify/api/tipos/StepperPart.md), [StepperSlotProps](https://geminexus.github.io/Reactify/api/tipos/StepperSlotProps.md), [StepperSlots](https://geminexus.github.io/Reactify/api/tipos/StepperSlots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Stepper.json](https://geminexus.github.io/Reactify/api/Stepper.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
