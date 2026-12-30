# Accordion

Seções que abrem e fecham no lugar, uma embaixo da outra: perguntas
frequentes, grupos de configuração, detalhes de uma etapa. Por padrão,
abrir um item fecha o outro; `multiple` deixa vários abertos. Os itens
entram por `items` (configuração) ou por `AccordionItem` nos `children`.

Cada cabeçalho é um botão dentro de um título (`headingLevel`), com
`aria-expanded`; as setas, Home e End levam o foco de um cabeçalho ao outro. O conteúdo
em função recebe `{ open, close, toggle }` e age no próprio item.

```tsx
import { Accordion } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `multiple` | `boolean` | `false` | Vários itens abertos ao mesmo tempo. Padrão: `false` (abrir um fecha o outro). |
| `value` | `string \| readonly string[] \| null` | — | O item aberto, controlado pelo app (`null`: nenhum). Use com `onValueChange`. |
| `defaultValue` | `string \| readonly string[] \| null` | — | O item aberto de início, sem controlar. |
| `items` | `readonly AccordionItemConfig[]` | — | Os itens, em configuração. Alternativa a `children` com `AccordionItem`. |
| `children` | `ReactNode` | — | Os itens, como `AccordionItem`. Alternativa a `items`. |
| `variant` | `AccordionVariant` | `"plain"` | O estilo: `plain` (só os fios entre os itens), `outlined` (moldura) ou `tonal` (fundo suave). Padrão: `"plain"`. |
| `separated` | `boolean` | `false` | Cada item vira um bloco próprio, com espaço entre eles. Padrão: `false`. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | A altura do cabeçalho; aceita valor por breakpoint. Sem ela, vale a densidade da subárvore. |
| `chevron` | `"start" \| "end"` | `"end"` | O lado da seta. Padrão: `"end"`. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | O nível do título de cada item (`h2` a `h6`). Padrão: 3. |
| `disabled` | `boolean` | — | Desabilita todos os itens. |
| `keepMounted` | `boolean` | `false` | Mantém o conteúdo fechado no DOM (para a busca do site, ou estado de formulário). Padrão: `false`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<AccordionPart>` | — | Classes por parte (`accordionParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onValueChange` | `((value: string \| null) => void) \| ((value: string[]) => void)` | Recebe o `id` do item aberto, ou `null` quando fecha. |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-separated`: Cada item é um bloco próprio (`separated`).
- `classNames.item`
  - `data-open`: O item está aberto.
  - `data-disabled`: O item (ou o acordeão) está desabilitado.
- `classNames.header`
- `classNames.trigger`
- `classNames.icon`
- `classNames.text`
- `classNames.title`
- `classNames.description`
- `classNames.append`
- `classNames.chevron`
- `classNames.panel`
- `classNames.content`

Tipos do kit citados: [AccordionItemConfig](https://geminexus.github.io/Reactify/api/tipos/AccordionItemConfig.md), [AccordionPart](https://geminexus.github.io/Reactify/api/tipos/AccordionPart.md), [AccordionVariant](https://geminexus.github.io/Reactify/api/tipos/AccordionVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Accordion.json](https://geminexus.github.io/Reactify/api/Accordion.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
