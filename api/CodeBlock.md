# CodeBlock

Bloco de código com destaque de sintaxe e botão de copiar. Em stream, só as
linhas novas são coloridas: o que já apareceu não pisca.

O destaque usa shiki, carregado sob demanda (motor e cada linguagem na
primeira vez). Fora de uma conversa, importe a peça com `React.lazy` para o shiki
não entrar no pacote da tela:

```tsx
const CodeBlock = lazy(() =>
  import("./code-block").then((m) => ({
    default: m.CodeBlock,
  })),
);
```

```tsx
import { CodeBlock } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `code` (obrigatória) | `string` | — | O código a mostrar, como texto puro; o botão de copiar copia este valor. |
| `language` | `string` | — | Linguagem para o destaque ("ts", "json", "bash"…); fora da lista, sai sem cor. |
| `title` | `ReactNode` | — | Nome do arquivo ou do trecho (texto, ou um nó com ícone); também é o nome acessível do código. Sem ele, o cabeçalho mostra a linguagem e o código se chama "Código" mais a linguagem (`messages.codeBlock`). |
| `actions` | `ReactNode` | — | Ações do bloco (baixar, abrir no editor), antes do botão de copiar. Use botões só de ícone com `aria-label`. |
| `wrap` | `boolean` | `false` | Quebra linhas longas em vez de rolar na horizontal. |
| `lineNumbers` | `boolean` | `false` | Numera as linhas à esquerda. Padrão: `false`. |
| `theme` | `CodeTheme` | — | Tema do realce (claro e escuro). Padrão: `defaultCodeTheme`. Configurável nos padrões (`defaults.CodeBlock.theme`), e aí vale também para os blocos do `Markdown`. Os loaders precisam ser estáveis (constante de módulo). |
| `className` | `string` | — | Classe da raiz. |
| `classNames` | `ClassNames<CodeBlockPart>` | — | Classes por parte (`codeBlockParts`). |
| `slotProps` | `SlotProps<CodeBlockSlotProps>` | — | Props da subpeça `copy` (`CodeBlockSlotProps`), somadas às do kit. @example <CodeBlock code={cmd} slotProps={{ copy: { onClick: () => track("copiou") } }} /> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.header`
- `classNames.title`
- `classNames.actions`
- `classNames.copy`
  - `data-copied`: O código acabou de ser copiado (volta sozinho depois de `Timing.success`, 2 s).
- `classNames.content`
  - `data-wrap`: Quebra de linha ligada (`wrap`).
  - `data-numbered`: Linhas numeradas (`lineNumbers`).
- `classNames.line`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [CodeBlockPart](https://geminexus.github.io/Reactify/api/tipos/CodeBlockPart.md), [CodeBlockSlotProps](https://geminexus.github.io/Reactify/api/tipos/CodeBlockSlotProps.md), [CodeTheme](https://geminexus.github.io/Reactify/api/tipos/CodeTheme.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/CodeBlock.json](https://geminexus.github.io/Reactify/api/CodeBlock.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
