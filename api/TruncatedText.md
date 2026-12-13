# TruncatedText

Texto que trunca quando não cabe: em uma linha (padrão) ou em `lines`
linhas. Cortado, o tooltip com o texto inteiro abre no mouse e no foco (o
`<span>` vira parada de Tab só quando cortado); inteiro, nada muda. O texto
completo fica sempre no DOM para o leitor de tela. Funciona solto ou dentro
de um `TruncatedTextGroup`. As props nativas do `<span>` seguem para ele.

`className` e `classNames` aceitam padrão pelo `KitProvider` e pelo
`KitDefaults` (chave `TruncatedText`) e somam às da instância. A parte
`tooltip` (`truncatedTextParts`) é o balão; o texto fica no `className`.

```tsx
import { TruncatedText } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `text` (obrigatória) | `string` | — | O texto inteiro: é o que aparece no tooltip e, sem `children`, o que se desenha e se mede. |
| `children` | `ReactNode` | — | Conteúdo desenhado no lugar do texto (o termo da busca em destaque, um trecho em negrito). É ele que o leitor de tela lê (o elemento não tem nome próprio), e o `text` segue no tooltip e na medida: precisa dizer o mesmo que `text`, só com formatação (como `<mark>`). Trocar `children` exige trocar `text` junto. |
| `lines` | `number` | `1` | Quantas linhas mostrar antes de cortar com reticências. Padrão `1`; com mais, o texto quebra e o corte é na altura (descrição num cartão). |
| `className` | `string` | — | Classes extras no elemento que trunca (largura máxima, tipografia). |
| `render` | `ReactElement` | — | Elemento a desenhar no lugar do `<span>` (um link, o título de uma peça): ele é que trunca, recebe o foco quando cortado e abre o tooltip. |
| `classNames` | `ClassNames<TruncatedTextPart>` | — | Classes por parte (`truncatedTextParts`): `tooltip`, o balão com o texto inteiro. |
| `slotProps` | `SlotProps<TruncatedTextSlotProps>` | — | Props da subpeça `tooltip` (`TruncatedTextSlotProps`), somadas às do texto: o alinhamento do balão e a classe dele. @example <TruncatedText text={nome} slotProps={{ tooltip: { align: "start" } }} /> |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `classNames.tooltip`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [TruncatedTextPart](https://geminexus.github.io/Reactify/api/tipos/TruncatedTextPart.md), [TruncatedTextSlotProps](https://geminexus.github.io/Reactify/api/tipos/TruncatedTextSlotProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/TruncatedText.json](https://geminexus.github.io/Reactify/api/TruncatedText.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
