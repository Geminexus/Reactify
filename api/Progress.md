# Progress

Progresso de uma tarefa longa: barra (`linear`) ou anel (`circular`), com
ou sem valor conhecido. O rótulo é o nome acessível (visível, ou só para
leitor de tela com `hideLabel`); `aria-valuenow` acompanha o valor.

`type`, `size` e `color` aceitam padrão pelo `KitProvider` e pelo `KitDefaults`
(chave `Progress`).

Partes (`progressParts`): `label`, `track`, `indicator` e `value`.
`className` é a raiz; `className` e `classNames` somam aos dos padrões.
As props nativas de `div` e a `ref` chegam à raiz; estados em `progressStates`.

```tsx
import { Progress } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` | `ReactNode` | — | O que está andando ("Importando pedidos"); é o nome acessível. Sem ele, o nome é `messages.loading` ("Carregando") e o rótulo fica oculto. Aceita um nó (com ênfase, selo); então passe `textValue`, que dá o nome acessível. |
| `textValue` | `string` | — | O texto do `label` quando ele não é texto; o nome acessível da barra. |
| `value` | `number` | — | De 0 a `max`. Ausente = indeterminado (não sabemos quanto falta): um traço percorre a barra, ou um arco gira no anel; no movimento reduzido, a barra ou o anel fica cheio e esmaecido, parado. |
| `max` | `number` | `100` | Valor que fecha a tarefa (`value === max` é 100%). Padrão: 100. |
| `formatValue` | `(value: number, max: number) => string` | — | Texto do valor, mostrado e anunciado (`aria-valuetext`): `(3, 18) => "3 de 18 arquivos"`. Sem ele, o valor é a porcentagem de `value/max`. |
| `size` | `ProgressSize` | `"md"` | Tamanho: `sm`, `md` (padrão), `lg` ou um número em px. Ver `ProgressSize`. |
| `type` | `ProgressType` | `"linear"` | `linear` (padrão) é a barra; `circular`, o anel. |
| `showValue` | `boolean` | — | Mostra a porcentagem: ao lado do rótulo na barra, no centro do anel. |
| `hideLabel` | `boolean` | — | Rótulo só para leitor de tela, quando o lugar já diz o que carrega (a barra sob o cabeçalho da `DataTable`, a do arquivo no `FileField`). |
| `color` | `KitColor` | `"progress"` | Cor do traço: um tom do kit ou uma cor CSS livre. Padrão `progress`, o índigo de andamento (a primária da marca fica só no botão principal). Todo tom passa 3:1 contra o trilho e as superfícies (`warning` usa a cor de texto do tom, mais escura que o amarelo sólido). Com cor livre, o contraste fica com quem passa a cor. |
| `className` | `string` | — | Classes do root. No anel, `--progress-size` sobrescreve o diâmetro que `size` dá (`[--progress-size:--spacing(10)]`), na instância ou num ancestral. Abaixo de 56px o valor fica oculto. |
| `classNames` | `ClassNames<ProgressPart>` | — | Classes por parte (`progressParts`): `label`, `track` (o trilho da barra ou o círculo de fundo do anel), `indicator` (o traço de progresso) e `value` (a porcentagem). No anel, a cor do traço vem de `stroke-*`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-indeterminate`: Sem `value`: não se sabe quanto falta.
  - `data-progressing`: Com `value` abaixo de `max`.
  - `data-complete`: `value` chegou a `max`.
  - `data-type` (`"linear" | "circular"`): A forma em vigor (`type`): barra ou anel.
- `classNames.label`
  - `data-indeterminate`: Sem `value`: não se sabe quanto falta.
  - `data-progressing`: Com `value` abaixo de `max`.
  - `data-complete`: `value` chegou a `max`.
- `classNames.track`
  - `data-indeterminate`: Sem `value`: não se sabe quanto falta.
  - `data-progressing`: Com `value` abaixo de `max`.
  - `data-complete`: `value` chegou a `max`.
- `classNames.indicator`
  - `data-indeterminate`: Sem `value`: não se sabe quanto falta.
  - `data-progressing`: Com `value` abaixo de `max`.
  - `data-complete`: `value` chegou a `max`.
- `classNames.value`
  - `data-indeterminate`: Sem `value`: não se sabe quanto falta.
  - `data-progressing`: Com `value` abaixo de `max`.
  - `data-complete`: `value` chegou a `max`.

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [ProgressPart](https://geminexus.github.io/Reactify/api/tipos/ProgressPart.md), [ProgressSize](https://geminexus.github.io/Reactify/api/tipos/ProgressSize.md), [ProgressType](https://geminexus.github.io/Reactify/api/tipos/ProgressType.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Progress.json](https://geminexus.github.io/Reactify/api/Progress.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
