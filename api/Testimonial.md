# Testimonial

Depoimento de um cliente: a citação, quem disse (foto, nome, cargo) e,
se quiser, a nota em estrelas e a marca da empresa. É uma `figure` com a
citação em `blockquote` e o autor na legenda.

```tsx
import { Testimonial } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `quote` (obrigatória) | `ReactNode` | — | O que a pessoa disse, sem as aspas (a peça as desenha). |
| `name` (obrigatória) | `string` | — | Quem disse. |
| `role` | `ReactNode` | — | O cargo e a empresa ("Gerente de compras, Mercado Bom Preço"). |
| `avatar` | `string` | — | A foto de quem disse; sem ela, as iniciais do nome. |
| `rating` | `number` | — | A nota, de 0 a 5, em estrelas acima da citação. |
| `logo` | `ReactNode` | — | A marca da empresa, na ponta da linha do autor. |
| `variant` | `"plain" \| "outlined" \| "tonal"` | `"outlined"` | O estilo: sem moldura, com fio ou com fundo suave. Padrão: `"outlined"`. |
| `size` | `"md" \| "lg"` | `"md"` | O tamanho da citação: `md` (numa grade) ou `lg` (o depoimento de destaque). Padrão: `"md"`. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<TestimonialPart>` | — | Classes por parte (`testimonialParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-variant` (`"plain" | "outlined" | "tonal"`): O estilo em vigor (`variant`).
  - `data-size` (`"md" | "lg"`): O tamanho da citação (`size`).
- `classNames.quote`
- `classNames.author`
- `classNames.avatar`
- `classNames.name`
- `classNames.role`
- `classNames.rating`
- `classNames.logo`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [TestimonialPart](https://geminexus.github.io/Reactify/api/tipos/TestimonialPart.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Testimonial.json](https://geminexus.github.io/Reactify/api/Testimonial.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
