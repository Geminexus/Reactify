# Alert

Aviso fixo na página. Todo tom tem ícone e texto (a cor nunca é a única
pista). `danger` e `warning` são anunciados na hora (`role="alert"`).

`variant`, `color`, `density`, `rounded`, `border` e `closable` aceitam padrão
pelo `KitProvider` e pelo `KitDefaults` (chave `Alert`). Um `color` padrão vale como a prop: troca a cor de todo
tom da subárvore, e o ícone e o anúncio continuam os do `tone`.

Partes (`alertParts`): `icon`, `title`, `content`, `actions` e `close`.
`className` é o aviso; `className` e `classNames` somam aos dos padrões.
`slots` troca o conteúdo do ícone, do título e o X, com `renderDefault`.
As props nativas de `div` e a `ref` chegam à raiz; estados em `alertStates`.

```tsx
import { Alert } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `tone` | `AlertTone` | `"info"` | Tom do aviso: escolhe o ícone padrão, a cor e o anúncio (`danger` e `warning` são anunciados na hora). Padrão: `info`. |
| `color` | `KitColor` | — | Cor no lugar da cor do tom: outro tom do kit (`primary`, `neutral`, `progress`...) ou uma cor CSS livre. O ícone e o anúncio continuam os do `tone`. Com cor livre, o contraste AA do texto fica com quem passa a cor. |
| `variant` | `AlertVariant` | `"tonal"` | Superfície. Padrão: `tonal`. |
| `icon` | `ReactNode \| false` | — | Ícone no lugar do ícone do tom (elemento de qualquer biblioteca), ou `false` para tirar o ícone. Sem ícone, o título carrega o tom sozinho: escreva-o de modo que o sentido não dependa da cor. |
| `title` | `ReactNode` | — | Frase curta do que aconteceu, em destaque. |
| `headingLevel` | `HeadingLevel` | — | Nível do título (`h1`…`h6`). Sem ele, o título é um `div`. |
| `children` | `ReactNode` | — | Detalhe e próximo passo. |
| `actions` | `ReactNode \| ((api: { close: () => void; }) => ReactNode)` | — | Ações do aviso, abaixo do texto (botões do kit, links). Para a ação herdar a cor do aviso em qualquer variante, use `color="currentColor"` no Button. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro e vão do aviso. Sem a prop nem padrão (`KitDefaults`), segue a densidade da subárvore (`data-density` num ancestral, `data-kit-density` do `<html>`; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta à da subárvore. |
| `rounded` | `KitRounded` | `"xl"` | Raio dos cantos. Padrão: `xl`. |
| `border` | `"start"` | — | `start`: faixa de 4px na cor sólida do tom (a do traço do `Progress`) na borda inicial. Sem ela, o aviso só tem o contorno da variante. |
| `className` | `string` | — | Classes extras na raiz do aviso (margem, largura). |
| `classNames` | `ClassNames<AlertPart>` | — | Classes por parte (`alertParts`): `icon` (a casa do ícone), `title`, `content` (o detalhe), `actions` e `close` (o X). O `close` já tem classes responsivas de margem (`sm:-my-2 sm:-me-2`): para trocá-las, use o mesmo prefixo (`sm:my-0`). |
| `closable` | `boolean` | `false` | Torna o aviso dispensável: aparece o X e arrastar para o lado (toque ou mouse) além de 80px pede o fechamento; abaixo disso, volta ao lugar. Espace os avisos com `gap` no contêiner: o vão recolhe junto; com `space-y-*`, os vizinhos saltam esse espaço. |
| `open` | `boolean` | — | Aviso visível (controlado). Padrão: aberto, sem estado no app. |
| `defaultOpen` | `boolean` | `true` | Estado inicial do modo não controlado. Padrão: `true`. |
| `dismissLabel` | `string` | — | Nome acessível do X. Padrão: o `dismissAlert` das mensagens do kit. |
| `slots` | `Slots<AlertSlotMap>` | — | Conteúdo das partes, com o padrão em `renderDefault`: `icon` (o que vai na casa do ícone, que o kit mantém com a medida e o alinhamento), `title` (o texto, dentro do elemento do título) e `close` (o X inteiro, com o `close` do kit). O slot desenha a parte mesmo sem a prop (`icon` com `false`, sem `title`); `null` a tira. Aceita padrão pelo `KitDefaults` (chave `Alert`): um ícone próprio por tom em todo o app, por exemplo. Atenção ao `title` no padrão: ele roda em todo aviso da subárvore, também nos sem `title`; devolva `renderDefault()` (vazio sem título) quando não houver o que acrescentar. @example slots={{ icon: ({ tone }, renderDefault) => (tone === "danger" ? <ShieldAlertIcon /> : renderDefault()) }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Chamado quando o X, o arrasto ou o `close` de `actions` pedem fechar (`false`). Controlado, quem usa decide: se o `open` não mudar, o aviso fica e o X segue valendo. |
| `onExited` | `() => void` | Chamado uma vez, ao fim da saída (depois de deslizar e de a altura recolher): é onde o app tira o aviso da lista. |

## Slots

- `slots.icon`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ tone: AlertTone; icon: ReactNode; }>`
- `slots.title`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ title: ReactNode; }>`
- `slots.close`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| (SlotRender<{ close: () => void; label: string; }>)`

## Partes

- `className`
  - `data-tone` (`"info" | "success" | "warning" | "danger"`): O tom em vigor (`tone`).
  - `data-variant` (`"tonal" | "outlined" | "flat" | "solo"`): A superfície em vigor (`variant`).
- `classNames.icon`
- `classNames.title`
- `classNames.content`
- `classNames.actions`
- `classNames.close`

Tipos do kit citados: [AlertPart](https://geminexus.github.io/Reactify/api/tipos/AlertPart.md), [AlertSlotMap](https://geminexus.github.io/Reactify/api/tipos/AlertSlotMap.md), [AlertTone](https://geminexus.github.io/Reactify/api/tipos/AlertTone.md), [AlertVariant](https://geminexus.github.io/Reactify/api/tipos/AlertVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Alert.json](https://geminexus.github.io/Reactify/api/Alert.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
