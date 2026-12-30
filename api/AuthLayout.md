# AuthLayout

A tela centrada fora do `AppShell`: entrar, criar conta, recuperar senha,
aceitar um convite, confirmar um código. Marca, título (o `h1`), descrição,
o formulário e a linha de troca numa coluna estreita, centrada na altura
da tela; com `aside`, um painel lateral divide a tela a partir de `lg`. A
tela rola inteira quando o formulário é longo, e as bordas respeitam a
área segura do aparelho.

```tsx
import { AuthLayout } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `title` (obrigatória) | `ReactNode` | — | O título da tela ("Entrar", "Criar conta"): o `h1` da página (`headingLevel`). |
| `description` | `ReactNode` | — | Uma frase de apoio abaixo do título. |
| `children` | `ReactNode` | — | O formulário: um `FormBuilder`, campos soltos, botões de entrada social. |
| `brand` | `ReactNode` | — | A marca (logo e nome), acima do título. |
| `brandHref` | `string` | — | Destino da marca (a página inicial do site): com ele, a marca é um link do app, pelo `linkRenderer` do `KitProvider`. |
| `footer` | `ReactNode` | — | A linha de troca abaixo do formulário ("Não tem conta? Criar uma"). |
| `legal` | `ReactNode` | — | O rodapé da tela: termos de uso, privacidade, ajuda. |
| `actions` | `ReactNode` | — | O canto do topo: `ThemeToggle`, seletor de idioma, "Voltar ao site". |
| `aside` | `ReactNode` | — | O painel lateral: a marca em destaque, um depoimento, uma imagem do produto. Com ele, a tela vira duas colunas; onde o `asideHide` o esconde (no celular e no tablet, por padrão), fica só o formulário. |
| `asidePosition` | `"start" \| "end"` | `"end"` | O lado do painel lateral. Padrão: `"end"`. |
| `asideHide` (aceita breakpoint) | `HideValue` | `{ base: true, lg: false }` | Quando o painel lateral some, no formato do `hide` do kit, pela largura da tela. Padrão: `{ base: true, lg: false }` (aparece a partir de `lg`). @example asideHide="mobile" |
| `variant` | `"card" \| "plain"` | — | A superfície do formulário: `card` (cartão com borda e sombra) ou `plain` (direto no fundo da tela). Padrão: `card` sem painel lateral e `plain` com ele (a coluna já delimita o formulário). |
| `size` | `AuthLayoutSize` | `"sm"` | A largura da coluna do formulário: 24, 28 ou 32rem. Padrão: `"sm"`. |
| `align` | `"center" \| "start"` | `"center"` | O alinhamento da marca, do título, da linha de troca e do rodapé. Padrão: `"center"`. |
| `backdrop` | `"none" \| "grid" \| "dots" \| "glow"` | `"none"` | O desenho de fundo, que some para as bordas, como no `Hero`: `grid`, `dots` ou `glow`. Decorativo. Padrão: `"none"`. |
| `headingLevel` | `1 \| 2 \| 3` | `1` | O nível do título. Padrão: 1 (o título da página). |
| `background` | `ReactNode` | — | Um fundo próprio atrás de tudo (uma imagem, uma ilustração), no lugar do `backdrop`. Decorativo: fica fora da leitura e do foco. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<AuthLayoutPart>` | — | Classes por parte (`authLayoutParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-variant` (`"card" | "plain"`): A superfície do formulário em vigor (`variant`).
  - `data-align` (`"center" | "start"`): O alinhamento da marca, do título e do rodapé (`align`).
  - `data-aside` (`"start" | "end"`): Há painel lateral (`aside`), e de que lado (`asidePosition`).
  - `data-backdrop` (`"none" | "grid" | "dots" | "glow"`): O desenho de fundo (`backdrop`).
- `classNames.backdrop`
- `classNames.actions`
- `classNames.main`
- `classNames.panel`
- `classNames.brand`
- `classNames.header`
- `classNames.title`
- `classNames.description`
- `classNames.content`
- `classNames.footer`
- `classNames.legal`
- `classNames.aside`

Tipos do kit citados: [AuthLayoutPart](https://geminexus.github.io/Reactify/api/tipos/AuthLayoutPart.md), [AuthLayoutSize](https://geminexus.github.io/Reactify/api/tipos/AuthLayoutSize.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/AuthLayout.json](https://geminexus.github.io/Reactify/api/AuthLayout.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
