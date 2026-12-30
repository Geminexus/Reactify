# RelativeTime

Quanto tempo faz, ou falta, desde uma data: "há 5 minutos", "ontem", "em 3
dias". O texto se atualiza sozinho e segue o `locale` do `KitProvider`; a
data completa fica na dica e no `dateTime` do `<time>`. No servidor e antes
de hidratar, a peça desenha a data completa (a hora do servidor não é a da
pessoa), e troca para o relativo no navegador.

Fora de componente, use `formatRelative` (de `helpers`) ou o do `useFormat`.

```tsx
import { RelativeTime } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `value` (obrigatória) | `Date \| number \| string` | — | A data: `Date`, timestamp em ms ou texto ISO 8601. |
| `length` | `RelativeTimeStyle` | `"long"` | Por extenso ("há 5 minutos") ou curto ("há 5 min."). Padrão: `"long"`. |
| `format` | `Exclude<DateFormat, "time">` | `"datetime"` | A data completa, mostrada na dica e antes de o navegador assumir: só o dia ou dia e hora. Padrão: `"datetime"`. |
| `absoluteAfter` | `number` | — | A partir de quantos milissegundos de distância a peça mostra a data completa no lugar do tempo relativo ("12/03/2026" em vez de "há 9 meses"). Sem ele, sempre relativo. |
| `now` | `Date \| number` | — | O instante de comparação, fixo: com ele a peça não usa o relógio (não se atualiza) e desenha o tempo relativo já no servidor. Serve ao relatório "em relação ao fechamento", ao teste e à story. Sem ele, agora. |
| `interval` | `number` | — | De quanto em quanto tempo o texto se atualiza, em ms. Padrão: 30000. |
| `tooltip` | `boolean` | `true` | Mostra a data completa numa dica, no mouse e no toque longo. Padrão: `true`. |
| `className` | `string` | — | Classes da raiz. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [DateFormat](https://geminexus.github.io/Reactify/api/tipos/DateFormat.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [RelativeTimeStyle](https://geminexus.github.io/Reactify/api/tipos/RelativeTimeStyle.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/RelativeTime.json](https://geminexus.github.io/Reactify/api/RelativeTime.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
