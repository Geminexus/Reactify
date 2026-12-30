# Tour

Passeio guiado: uma sequência de passos que mostram a tela a quem chega,
cada um com o alvo em destaque (o resto escurece) e um cartão ao lado com
título, texto, contador e os botões Voltar, Próximo e Pular. Passo sem alvo
fica no centro, para a abertura e o fim. O cartão troca de lado quando não
cabe e, em tela estreita, vira folha na borda oposta ao alvo.

O foco fica preso no cartão e volta de onde saiu ao fechar; ← e → andam
pelos passos, Esc pula, e cada passo é anunciado ao leitor de tela. Aberto
e passo são controlados ou não. Com `storageKey`, o passeio só abre sozinho
para quem ainda não viu.

`padding`, `interactive`, `className`, `classNames` e `slots` aceitam
padrão pelo `KitDefaults` (chave `Tour`).

```tsx
import { Tour } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `steps` (obrigatória) | `ReadonlyArray<TourStep>` | — | Os passos, na ordem. |
| `open` | `boolean` | — | Passeio aberto (controlado). |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Com `storageKey`, só abre para quem ainda não viu. Padrão: `false`. |
| `step` | `number` | — | A posição do passo à vista, de 0 (controlado). |
| `defaultStep` | `number` | `0` | O passo inicial (não controlado). Padrão: `0`. |
| `storageKey` | `string` | — | Lembra que a pessoa já viu: ao concluir ou pular, o kit grava esta chave no `localStorage`, e o `defaultOpen` deixa de abrir o passeio nas próximas visitas. Para mostrar de novo, abra pelo `open` controlado (ou apague a chave). Sem `localStorage` (servidor, modo privado), não lembra. @example <Tour steps={steps} defaultOpen storageKey="tour-painel-v1" /> |
| `interactive` | `boolean` | `false` | Deixa clicar e digitar no alvo de todos os passos. Padrão: `false` (o alvo fica à vista, mas só o cartão recebe clique e foco). |
| `padding` | `number` | `6` | A folga, em px, entre o alvo e o contorno do destaque. Padrão: `6`. |
| `label` | `string` | — | Nome acessível do passeio quando o título do passo não é texto. Padrão: o das mensagens. |
| `className` | `string` | — | Classes do cartão. |
| `classNames` | `ClassNames<TourPart>` | — | Classes por parte (`tourParts`). |
| `slots` | `Slots<{ card: TourCardVars; }>` | — | `card` troca o conteúdo do cartão inteiro e recebe o passo, a posição e as funções que andam pelo passeio (`TourCardVars`), mais o padrão (`renderDefault`). O kit segue cuidando da posição, do destaque, do foco e do teclado. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (concluir, pular, Esc). |
| `onStepChange` | `(step: number) => void` | Chamado com a posição do passo a cada troca. |
| `onFinish` | `() => void` | A pessoa chegou ao fim e concluiu. |
| `onSkip` | `(step: number) => void` | A pessoa saiu antes do fim (Pular ou Esc); recebe a posição em que estava. |

## Slots

- `slots.card`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TourCardVars>`

## Partes

- `className`
  - `data-placement` (`"top" | "bottom" | "start" | "end" | "center" | "sheet"`): Onde o cartão ficou: um lado do alvo, o centro (passo sem alvo) ou a folha da tela estreita.
  - `data-step`: A posição do passo à vista, de 1.
  - `data-last`: O último passo: o botão de avançar conclui.
- `classNames.backdrop`
- `classNames.highlight`
- `classNames.title`
- `classNames.description`
- `classNames.content`
- `classNames.footer`
- `classNames.counter`
- `classNames.actions`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TourCardVars](https://geminexus.github.io/Reactify/api/tipos/TourCardVars.md), [TourPart](https://geminexus.github.io/Reactify/api/tipos/TourPart.md), [TourStep](https://geminexus.github.io/Reactify/api/tipos/TourStep.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Tour.json](https://geminexus.github.io/Reactify/api/Tour.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
