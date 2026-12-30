# Footer

O rodapé do site: a marca com a frase dela, as colunas de links, as redes
sociais e a faixa de baixo com os direitos e os links legais. As colunas
seguem a largura do contêiner (duas no celular). É o `footer` da página,
com uma navegação nomeada e um grupo por coluna.

```tsx
import { Footer } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `brand` | `ReactNode` | — | A marca (logo e nome). |
| `brandHref` | `string` | — | Destino da marca (a página inicial): com ele, a marca vira link. |
| `description` | `ReactNode` | — | A frase da marca, sob o logo. |
| `columns` | `readonly FooterColumn[]` | `[]` | As colunas de links. No `layout="simple"`, os links de todas as colunas viram uma linha só, sem os títulos. |
| `social` | `readonly FooterSocialLink[]` | `[]` | As redes sociais: ícones com nome acessível. |
| `children` | `ReactNode` | — | Conteúdo próprio junto da marca: a assinatura da newsletter, um selo de segurança, o endereço. |
| `copyright` | `ReactNode` | — | A linha de direitos, na faixa de baixo ("© 2026 Loja Aurora"). O kit não escreve o ano sozinho: no servidor ele não sabe a data da pessoa. |
| `legal` | `readonly FooterLink[] \| ReactNode` | — | Os links legais da faixa de baixo (termos, privacidade), ou um nó próprio. |
| `actions` | `ReactNode` | — | Controles no fim da faixa de baixo: o `ThemeToggle`, o seletor de idioma. |
| `layout` | `"columns" \| "simple"` | `"columns"` | A forma: `columns` (a marca de um lado e as colunas de links do outro) ou `simple` (tudo centrado, numa coluna estreita, para um app pequeno). Padrão: `"columns"`. |
| `tone` | `"plain" \| "muted" \| "inverse"` | `"plain"` | O fundo, como na `Section`: `plain` (o da página, com um fio em cima), `muted` (a faixa cinza) ou `inverse` (o tema escuro, qualquer que seja o da página). Padrão: `"plain"`. |
| `width` | `ContainerWidth` | `"contained"` | A largura do conteúdo (a do `Container`). Padrão: `"contained"`. |
| `headingLevel` | `HeadingLevel` | `2` | O nível do título de cada coluna. Padrão: 2. |
| `className` | `string` | — | Classes da raiz. |
| `classNames` | `ClassNames<FooterPart>` | — | Classes por parte (`footerParts`). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-layout` (`"columns" | "simple"`): A forma em vigor (`layout`).
  - `data-tone` (`"plain" | "muted" | "inverse"`): O fundo (`tone`).
- `classNames.container`
- `classNames.main`
- `classNames.intro`
- `classNames.brand`
- `classNames.description`
- `classNames.content`
- `classNames.social`
- `classNames.socialLink`
  - `data-external`: O link sai do site.
- `classNames.nav`
- `classNames.column`
- `classNames.columnTitle`
- `classNames.links`
- `classNames.link`
  - `data-external`: O link sai do site.
- `classNames.badge`
- `classNames.bottom`
- `classNames.copyright`
- `classNames.legal`
- `classNames.actions`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ContainerWidth](https://geminexus.github.io/Reactify/api/tipos/ContainerWidth.md), [FooterColumn](https://geminexus.github.io/Reactify/api/tipos/FooterColumn.md), [FooterLink](https://geminexus.github.io/Reactify/api/tipos/FooterLink.md), [FooterPart](https://geminexus.github.io/Reactify/api/tipos/FooterPart.md), [FooterSocialLink](https://geminexus.github.io/Reactify/api/tipos/FooterSocialLink.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Footer.json](https://geminexus.github.io/Reactify/api/Footer.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
