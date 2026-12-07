# Toaster

Host dos toasts, com as cores dos tokens. O `KitProvider` já monta um na
raiz (configure-o por `toaster`); monte este só com `toaster={false}` no
provider, ou fora dele. Dentro de um provider que já monta o dele, não
desenha nada e avisa no console. Segue o tema do `KitProvider`
(`useTheme`); a prop `theme` fixa outro.

```tsx
import { Toaster } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `position` | `ToastPosition` | `"bottom-right"` | Canto da tela onde os toasts aparecem. Padrão: `bottom-right`. Abaixo de 600px, o toast ocupa a largura da tela (menos a margem) e só o lado de cima ou de baixo vale. |

Repassa também as props do sonner.

## Eventos

Sem eventos próprios.

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [ToastPosition](https://geminexus.github.io/Reactify/api/tipos/ToastPosition.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Toaster.json](https://geminexus.github.io/Reactify/api/Toaster.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
