# ActionConfig

Uma ação descrita por configuração; a mesma forma serve ao menu, à barra e à
paleta de comandos. Com `href`, a ação é navegação e vira um link de verdade
(pelo `KitProvider`): abre em nova aba, mostra o destino e o leitor de tela
a anuncia como link. Com `dialog`, a ação abre um `Dialog` do kit, sem
estado no app.

```tsx
import type { ActionConfig } from "@geminexus/reactify";
```

## Definição

```ts
type ActionConfig = ActionBase &
  (
    | {
        /**
         * O que a ação faz. Devolvendo uma promessa, a ação fica em andamento
         * (desabilitada, com o indicador) até ela terminar, sem `useState` no
         * app; se rejeitar, o kit avisa o erro num toast (`errorMessage`).
         *
         * @example
         * { id: "export", label: "Exportar", onSelect: () => api.export() }
         */
        // União de funções, não de retornos: `() => lista.push(x)` segue valendo.
        onSelect: (() => void) | (() => Promise<unknown>);
        href?: undefined;
        dialog?: undefined;
      }
    | {
        /** Destino da navegação. */
        href: string;
        /** Efeito extra ao seguir o link (registro, fechar um painel). */
        onSelect?: () => void;
        /** Link não pede confirmação: confirme no destino. */
        confirm?: undefined;
        /** Link não abre diálogo: o destino é outra página. */
        dialog?: undefined;
      }
    | {
        /**
         * Abre um `Dialog` do kit com estas props (título, corpo, `actions`,
         * `onSubmit`, `size`…), sem `open` nem `useState` no app, como o
         * `confirm`. O corpo e as `actions` em função recebem `{ close }`. Na
         * `ActionBar`, no `ActionMenu`, no `ContextMenu` e na `CommandPalette`,
         * o diálogo fica na própria peça (que segue montada quando o menu ou a
         * paleta fecham): lê as props atuais da ação (um `loading` do envio, um
         * `title` que muda) e o conteúdo vê o contexto do app e o `KitDefaults`
         * em volta. Fora delas (a ação do toast, do vazio, do `QueryState`),
         * cai no host do `KitProvider` da raiz, com as props da abertura e só
         * o contexto acima do provider. Só em ação sem `href`.
         *
         * @example
         * { id: "new", label: "Novo cliente", dialog: { title: "Novo cliente", children: <ClientForm /> } }
         */
        dialog: ActionDialog;
        /** Efeito extra ao abrir o diálogo (registro, pré-carga). */
        onSelect?: () => void;
        href?: undefined;
        /** O diálogo já é o passo seguinte: confirme dentro dele. */
        confirm?: undefined;
      }
  );
```

Tipos do kit citados: [ActionBase](https://geminexus.github.io/Reactify/api/tipos/ActionBase.md), [ActionDialog](https://geminexus.github.io/Reactify/api/tipos/ActionDialog.md).

## Usado em

- [ActionBar](https://geminexus.github.io/Reactify/api/ActionBar.md): `primaryAction`, `actions`
- [ActionMenu](https://geminexus.github.io/Reactify/api/ActionMenu.md): `actions`
- [ContextMenu](https://geminexus.github.io/Reactify/api/ContextMenu.md): `actions`
- [ListItemActions](https://geminexus.github.io/Reactify/api/ListItemActions.md): `actions`
- [Page](https://geminexus.github.io/Reactify/api/Page.md): `actions`, `primaryAction`
- [PageHeader](https://geminexus.github.io/Reactify/api/PageHeader.md): `actions`, `primaryAction`
- [UserMenu](https://geminexus.github.io/Reactify/api/UserMenu.md): `actions`

## Citado pelos tipos

[ActionBarProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarProps.md), [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ActionMenuProps.md), [ColumnConfig](https://geminexus.github.io/Reactify/api/tipos/ColumnConfig.md), [CommandItemConfig](https://geminexus.github.io/Reactify/api/tipos/CommandItemConfig.md), [DataTableSelection](https://geminexus.github.io/Reactify/api/tipos/DataTableSelection.md), [IdlessAction](https://geminexus.github.io/Reactify/api/tipos/IdlessAction.md), [ListItemContent](https://geminexus.github.io/Reactify/api/tipos/ListItemContent.md), [UserMenuSection](https://geminexus.github.io/Reactify/api/tipos/UserMenuSection.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ActionConfig.json](https://geminexus.github.io/Reactify/api/types/ActionConfig.json).
