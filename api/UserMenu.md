# UserMenu

O menu da conta: o avatar (ou a pessoa inteira) abre um menu com o
cabeçalho da pessoa e as ações da conta. As ações são as de todo o kit
(`ActionConfig`): link, confirmação, diálogo e andamento automático valem
aqui como no `ActionMenu`. Vai nas `actions` da `AppBar` ou no `footer` da
`Drawer`.

`trigger`, `size`, `color`, `className`, `classNames`, `slots` e
`slotProps` aceitam padrão pelo `KitDefaults` (chave `UserMenu`).

```tsx
import { UserMenu } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `name` (obrigatória) | `string` | — | Nome da pessoa: as iniciais do avatar, o cabeçalho do menu e o nome acessível do gatilho. |
| `email` | `string` | — | E-mail da conta: a linha de apoio do cabeçalho e do gatilho `person`. |
| `description` | `ReactNode` | — | A linha de apoio no lugar do e-mail (o cargo, a organização atual). |
| `src` | `string` | — | URL da foto. Sem ela, as iniciais do `name`. |
| `color` | `KitColor` | `"neutral"` | Tom do fundo das iniciais. Padrão: `"neutral"`. |
| `actions` (obrigatória) | `ReadonlyArray<ActionConfig>` | — | As ações da conta, na forma de toda ação do kit (`ActionConfig`): `href` vira link, `confirm` pergunta, `dialog` abre o diálogo, `onSelect` assíncrono fica em andamento. As `destructive` (sair da conta) vão para o fim, separadas. |
| `sections` | `ReadonlyArray<UserMenuSection>` | — | Grupos de ações antes das `actions`, cada um com título opcional: as organizações para trocar, os atalhos de ajuda. @example sections={[{ id: "orgs", label: "Organizações", actions: orgs.map(toAction) }]} |
| `children` | `ReactNode` | — | Conteúdo próprio entre o cabeçalho e as ações: o plano da conta, o uso do mês. Não é item de menu: as setas pulam por ele, então ação que a pessoa precisa alcançar vai em `actions` ou `sections`. |
| `trigger` | `UserMenuTrigger` | `"avatar"` | A forma do gatilho. `avatar` (padrão): só o avatar, para o canto da `AppBar`. `person`: avatar, nome e linha de apoio na largura do contêiner, para o rodapé da barra lateral. |
| `collapsed` | `boolean` | `false` | Com `trigger="person"`, recolhe o gatilho para só o avatar: o rail recolhido da `Drawer` (`footer={({ collapsed }) => <UserMenu collapsed={collapsed} … />}`). |
| `size` | `"sm" \| "md"` | `"md"` | Lado do avatar do gatilho: `sm` 32px ou `md` 40px. O alvo de toque fica em 44px nos dois. |
| `label` | `string` | — | Nome acessível do gatilho. No avatar, o padrão é o `accountOf` das mensagens ("Conta de Renata Souza"). No `trigger="person"`, o nome à vista já nomeia o botão, e o `label` passa por cima dele: inclua o nome da pessoa no texto. |
| `open` | `boolean` | — | Menu aberto (controlado). Sem ele, o menu guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Padrão: `false`. |
| `itemProps` | `ActionItemPropsFn` | — | Props do elemento de cada item (`ActionItemPropsFn`), como no `ActionMenu`. |
| `className` | `string` | — | Classes do gatilho. |
| `classNames` | `ClassNames<UserMenuPart>` | — | Classes por parte (`userMenuParts`); somam às do kit e às dos padrões. |
| `slots` | `Slots<{ header: UserMenuHeaderVars; }>` | — | Conteúdo das partes. `header` em função recebe `{ name, description }` e o padrão (`renderDefault`); `null` tira o cabeçalho. |
| `slotProps` | `SlotProps<UserMenuSlotProps>` | — | Props das subpeças (`UserMenuSlotProps`): `popup`, `avatar` e `header`. |
| `ref` | `Ref<HTMLButtonElement>` | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (o gatilho, um item escolhido, Esc, clique fora). |

## Slots

- `slots.header`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<UserMenuHeaderVars>`

## Partes

- `className`
  - `data-trigger` (`"avatar" | "person"`): A forma do gatilho em vigor (`trigger`; `avatar` também com `collapsed`).
  - `data-popup-open`: O menu está aberto (vem do Base UI).
- `classNames.popup`
- `classNames.header`
- `classNames.content`
- `classNames.sectionLabel`
- `classNames.item`
  - `data-variant` (`"default" | "destructive"`): `destructive`: a ação apaga ou interrompe (sair da conta); `default`: as demais.
  - `data-disabled`: A ação não roda: `disabled` (com ou sem motivo) ou `loading`.
- `classNames.icon`
- `classNames.reason`
- `classNames.separator`

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [UserMenuHeaderVars](https://geminexus.github.io/Reactify/api/tipos/UserMenuHeaderVars.md), [UserMenuPart](https://geminexus.github.io/Reactify/api/tipos/UserMenuPart.md), [UserMenuSection](https://geminexus.github.io/Reactify/api/tipos/UserMenuSection.md), [UserMenuSlotProps](https://geminexus.github.io/Reactify/api/tipos/UserMenuSlotProps.md), [UserMenuTrigger](https://geminexus.github.io/Reactify/api/tipos/UserMenuTrigger.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/UserMenu.json](https://geminexus.github.io/Reactify/api/UserMenu.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
