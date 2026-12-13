# Toaster

Host dos toasts, com as cores dos tokens. O `KitProvider` já monta um na
raiz (configure-o por `toaster`); monte este só com `toaster={false}` no
provider, ou fora dele. Dentro de um provider que já monta o dele, não
desenha nada e avisa no console. Segue o tema do `KitProvider`
(`useTheme`); a prop `theme` fixa outro. `position` aceita valor por
breakpoint e `offset` conta a partir da borda livre, já acima da casca.

```tsx
import { Toaster } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `position` | `Responsive<ToastPosition>` | `"bottom-right"` | Onde os toasts aparecem, ou um valor por breakpoint da tela. Padrão: `bottom-right`. Abaixo de 600px o toast ocupa a largura da tela e só o lado de cima ou de baixo vale. @example position={{ base: "bottom-center", md: "top-center" }} |
| `offset` | `Offset` | — | Distância da borda livre da tela: o kit soma a casca (`--shell-top`, `--shell-bottom`) e a área segura (`--shell-left`, `--shell-right`), então o toast nunca fica sob a app bar nem sob a `BottomNav`. Número (px), texto CSS ou um valor por lado. Padrão: 24px; abaixo de 600px, o `mobileOffset` (padrão 16px). |
| `mobileOffset` | `Offset` | — | Como `offset`, para telas abaixo de 600px. Padrão: 16px. |
| `actionDuration` | `number` | — | Tempo na tela do toast com `action`, em ms: o maior entre este e o `duration`. Padrão 8000. O `duration` da chamada sempre vence. Com mais de um host montado vale o maior `actionDuration` entre eles; um valor menor que o padrão de 8000 só vale se algum host o configurar. @example <KitProvider toaster={{ actionDuration: 10000 }}> |
| `actionPlacement` | `"start" \| "end"` | — | Onde fica o botão de ação do toast: `"start"` (padrão) no início, ou `"end"` no fim da linha (à direita no LTR), abaixo da descrição. A opção `actionPlacement` do `toast(...)` e a chave `Toast` dos padrões vencem este valor. @example <KitProvider toaster={{ actionPlacement: "end" }}> |

Repassa também as props do sonner.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [ToastPosition](https://geminexus.github.io/Reactify/api/tipos/ToastPosition.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Toaster.json](https://geminexus.github.io/Reactify/api/Toaster.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
