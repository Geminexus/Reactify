# Button

Botão do kit, sobre o `Button` do Base UI. `render` troca o elemento
(um `<a>` de navegação, por exemplo; nesse caso passe `nativeButton={false}`).

`variant`, `color`, `rounded` e `size` (sem `icon`) aceitam padrão pelo
`KitProvider` e pelo `KitDefaults` (chave `Button`); `className` e
`classNames` também, e as classes somam às da instância.

`size` e `block` aceitam valor por breakpoint (`buttonResponsiveProps`). A
raiz traz `data-loading` e `data-success` quando verdadeiros, para o CSS.

```tsx
import { Button } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `size` (aceita breakpoint) | `"sm" \| "md" \| "lg" \| "icon" \| Partial<Record<KitBreakpointName \| "mobile", "sm" \| "md" \| "lg">> \| Partial<Record<KitBreakpointName \| "mobile", ButtonSizeName>>` | `"md"` | `sm` para listas densas; `lg` para a ação de uma tela vazia. Padrão: `md`. Aceita valor por breakpoint (`{ base: "sm", md: "md" }`), resolvido por CSS. |
| `disabled` | `boolean \| string` | — | Bloqueia a ação. Texto não vazio é o motivo: o botão segue desabilitado, mas focável, e o motivo abre num tooltip (mouse, foco e toque) e vira a descrição acessível. Prefira o motivo a um botão mudo sempre que a pessoa puder resolver o bloqueio ("Sem estoque no depósito"). Com motivo, o Button renderiza um irmão `sr-only` (a descrição) ao lado do `<button>`. Evite pais sensíveis à posição dos filhos (`ButtonGroup`, `last:`, `space-x-*`): o irmão conta como filho. |
| `block` (aceita breakpoint) | `Responsive<boolean>` | — | Ocupa a largura toda do contêiner (`w-full`). Aceita valor por breakpoint, resolvido por CSS (sem esperar a hidratação): `block={{ mobile: true }}` é a largura toda só no celular, como no rodapé de um formulário. |
| `variant` | `KitVariant` | `"outlined"` | Estilo da superfície (vocabulário do kit). `outlined`: as ações comuns. `flat`: a ação principal da área, uma por vez. `text`: ação discreta em barra ou linha. `tonal`: destaque suave. `plain`: navegação dentro do texto, com o sublinhado da marca. Padrão: `outlined`. |
| `color` | `KitColor` | `"neutral"` | Papel da ação: um tom do kit ou uma cor livre. `primary` para a ação principal; `destructive` apaga ou interrompe (sempre com ícone e texto). Padrão: `neutral`. |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do botão. |
| `prependIcon` | `ReactNode` | — | Ícone antes do rótulo. Decorativo: fica fora do nome acessível. |
| `appendIcon` | `ReactNode` | — | Ícone depois do rótulo. Decorativo: fica fora do nome acessível. |
| `loading` | `boolean` | — | Em andamento: bloqueia novos cliques sem tirar o foco do botão. Só o `prependIcon` (ou um `<svg>` que seja filho direto) cede o lugar ao indicador; sem ele, o indicador cobre o conteúdo, que fica transparente no lugar, e a largura e o nome acessível não mudam. Em `text` e `plain` sem ícone, que não têm caixa, o indicador entra antes do rótulo, que continua visível. O rótulo fica o mesmo enquanto carrega: trocar o texto ("Salvar" → "Salvando") muda a largura do botão. O indicador e o `aria-busy` dizem que a ação está em andamento; o resultado se anuncia depois (`success` ou o erro da tela). |
| `loadingVariant` | `"spinner" \| "border"` | `"spinner"` | Como o `loading` aparece. `spinner`: o indicador girando, como descrito em `loading`. `border`: um traço percorre a borda do botão e o conteúdo fica como está, à vista; o botão segue bloqueado, focável e com `aria-busy`. Para a ação cujo rótulo precisa continuar legível enquanto corre. Padrão: `spinner`. |
| `success` | `boolean` | — | A ação terminou bem: o conteúdo dá lugar ao ✓ e ao `successLabel` (no `size="icon"`, só o ✓; o `aria-label` continua sendo o nome), e o rótulo é anunciado ao leitor de tela. O sucesso volta sozinho ao normal depois de `SUCCESS_VISIBLE_MS` e chama o `onSuccessEnd`. Para um novo sucesso, o app passa `success` a `false` e depois a `true`: um novo ciclo de `loading` com `success` parado em `true` não o mostra de novo. Montar já com `true` funciona. `loading` vence se os dois vierem, e o tempo só conta depois. Passe `success={false}` desde a montagem, nunca `undefined` até o sucesso: a prop presente liga o estado, com as camadas normal e de sucesso sempre montadas na mesma célula (a maior define a largura, que não muda na troca nem na volta) e a região de anúncio montada vazia, condição para o leitor de tela perceber a mudança. Ir de `undefined` para `true` remonta o conteúdo e a largura salta. Com `success` definido, o Button renderiza um irmão `sr-only` (a região de anúncio) ao lado do `<button>`. Evite pais sensíveis à posição dos filhos (`ButtonGroup`, `last:`, `space-x-*`): o irmão conta como filho. |
| `successLabel` | `string` | — | Rótulo curto do sucesso. Padrão: o `saved` das mensagens do kit ("Salvo"). |
| `href` | `string` | — | Destino: o botão vira o link do app (`linkRenderer` do kit), com a cara de botão e o papel de link. Desabilitado ou carregando, volta a ser um `<button>` desabilitado, que não navega. Com `render`, vale o `render`. |
| `target` | `string` | — | Alvo do link (`href`). Em `_blank`, o link leva `rel="noopener noreferrer"`. |
| `className` | `string` | — | Classes extras no botão; vencem as do kit no merge. |
| `classNames` | `ClassNames<ButtonPart, ButtonClassState>` | — | Classes por parte (`buttonParts`); somam às do kit e às dos padrões. Cada parte aceita texto ou função do estado (`ButtonClassState`): `{ spinner: ({ loading }) => (loading ? "text-primary" : undefined) }`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onSuccessEnd` | `() => void` | Chamado quando o sucesso some, `SUCCESS_VISIBLE_MS` depois de o sucesso aparecer (`success` em `true` e sem `loading`). |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

- `className`
  - `data-loading`: Em andamento (`loading`).
  - `data-success`: O sucesso à vista (`success`).
  - `data-disabled`: Bloqueado: `disabled` (com ou sem motivo) ou carregando.
- `classNames.prependIcon`
- `classNames.appendIcon`
- `classNames.spinner`
- `classNames.success`

Tipos do kit citados: [ButtonClassState](https://geminexus.github.io/Reactify/api/tipos/ButtonClassState.md), [ButtonPart](https://geminexus.github.io/Reactify/api/tipos/ButtonPart.md), [ButtonSizeName](https://geminexus.github.io/Reactify/api/tipos/ButtonSizeName.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitBreakpointName](https://geminexus.github.io/Reactify/api/tipos/KitBreakpointName.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [KitVariant](https://geminexus.github.io/Reactify/api/tipos/KitVariant.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Button.json](https://geminexus.github.io/Reactify/api/Button.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
