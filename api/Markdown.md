# Markdown

Markdown (mensagem de conversa, descrição de produto, arquivo .md). É o
único renderizador do kit; quem exibe texto em stream compõe esta peça.

HTML cru no texto não é executado: sai como texto (sem `rehype-raw`), e
links `javascript:` são descartados pela regra de URL do `react-markdown`.
Imagem só carrega da mesma origem ou de `allowedImageOrigins`; a de fora vira
link. A origem da tela é lida depois da montagem: o primeiro render é igual
no servidor e no cliente.
Os links passam pelo `linkRenderer` do `KitProvider` (o router do app); o
externo abre em nova aba com `rel="noreferrer noopener"` (ver `externalLinks`).

`className`, `classNames`, `slots` e `externalLinks` também vêm dos padrões
(`Markdown` em `KitDefaults`): as classes somam, e cada slot do nível mais
específico substitui os de fora.

```tsx
import { Markdown } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `string` | — | O texto em Markdown (com GFM: tabelas, listas de tarefas, riscado). |
| `streaming` | `boolean` | `false` | O texto ainda está chegando: o fim pela metade (cerca de código aberta, tabela sem a linha separadora) é tratado para não quebrar o layout nem piscar o que já apareceu. |
| `className` | `string` | — | Classes extras na raiz do texto (largura, margem). |
| `classNames` | `ClassNames<MarkdownPart>` | — | Classes por elemento (`MarkdownPart`), somadas às do padrão. Em `codeBlock`, viram o `className` do `CodeBlock`; em `table`, vão na `<table>`, em `tableFrame`, na moldura com rolagem que a envolve e em `tableBorder`, no fio de fora; a imagem de fora, que vira link, recebe as de `a`. |
| `slots` | `Slots<MarkdownSlotVars>` | — | Renderizador por elemento. **Exceção declarada do kit:** aqui o slot troca o elemento inteiro, não só o conteúdo. Para embrulhar sem perder o padrão (rolagem da tabela, `rel` do link, regra de imagem, `<label>` da tarefa), chame `renderDefault()` dentro da função. `null` não desenha o elemento. Em `p` e `li`, quando `vars.task` é verdadeiro, chame `renderDefault()`: sem ele a caixa da tarefa perde o nome acessível. Em `img`, o padrão respeita a regra de origem (imagem de fora vira link) e `vars.allowed` diz a decisão; um slot que desenha a própria `<img>` assume esse risco. |
| `slotProps` | `SlotProps<MarkdownSlotProps>` | — | Props da subpeça `codeBlock` (`MarkdownSlotProps`), somadas às do kit. @example <Markdown slotProps={{ codeBlock: { classNames: { header: "bg-muted" } } }}>{texto}</Markdown> |
| `allowedImageOrigins` | `ReadonlyArray<string>` | — | Origens (`https://arquivos.exemplo.com`) de onde imagens podem carregar, além da própria origem da tela. Imagem de outra origem vira link. |
| `externalLinks` | `MarkdownExternalLinks` | `"new-tab"` | Onde abre o link externo (com esquema, como `https://`): `"new-tab"` (padrão) abre em nova aba com `rel="noreferrer noopener"`; `"same-tab"` abre na mesma. O link relativo (`/pedidos/42`) e o absoluto da origem da tela abrem sempre na mesma aba, pelo `linkRenderer` do `KitProvider` (o da mesma origem, depois da montagem: no servidor ele sai como externo). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

- `slots.h1`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.h2`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.h3`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.h4`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.h5`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.h6`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.p`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars & { task: boolean; }>`
- `slots.ul`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.ol`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.li`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars & { task: boolean; }>`
- `slots.a`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ href?: string \| undefined; children: ReactNode; }>`
- `slots.strong`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.em`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.del`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.blockquote`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.hr`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<Record<string, never>>`
- `slots.code`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.codeBlock`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ code: string; language?: string \| undefined; }>`
- `slots.table`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.thead`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.tr`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.th`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars & { style?: CSSProperties \| undefined; }>`
- `slots.td`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars & { style?: CSSProperties \| undefined; }>`
- `slots.img`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ src: string; alt: string; allowed: boolean; }>`
- `slots.taskCheckbox`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ checked: boolean; }>`

## Partes

- `classNames.h1`
- `classNames.h2`
- `classNames.h3`
- `classNames.h4`
- `classNames.h5`
- `classNames.h6`
- `classNames.p`
- `classNames.ul`
- `classNames.ol`
- `classNames.li`
- `classNames.a`
- `classNames.strong`
- `classNames.em`
- `classNames.del`
- `classNames.blockquote`
- `classNames.hr`
- `classNames.code`
- `classNames.codeBlock`
- `classNames.table`
- `classNames.tableBorder`
- `classNames.tableFrame`
  - `data-scroll-start`: A tabela não cabe e há coluna escondida antes da vista (a moldura rola).
  - `data-scroll-end`: A tabela não cabe e há coluna escondida depois da vista (a moldura rola).
- `classNames.thead`
- `classNames.tr`
- `classNames.th`
- `classNames.td`
- `classNames.img`
- `classNames.taskCheckbox`

Tipos do kit citados: [ChildrenVars](https://geminexus.github.io/Reactify/api/tipos/ChildrenVars.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [MarkdownExternalLinks](https://geminexus.github.io/Reactify/api/tipos/MarkdownExternalLinks.md), [MarkdownPart](https://geminexus.github.io/Reactify/api/tipos/MarkdownPart.md), [MarkdownSlotProps](https://geminexus.github.io/Reactify/api/tipos/MarkdownSlotProps.md), [MarkdownSlotVars](https://geminexus.github.io/Reactify/api/tipos/MarkdownSlotVars.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Markdown.json](https://geminexus.github.io/Reactify/api/Markdown.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
