# TabConfig

```tsx
import type { TabConfig } from "@geminexus/reactify";
```

## Definição

```ts
interface TabConfig {
  value: string;
  /**
   * Rótulo da aba. Aceita nó (um selo, um ícone ao lado do texto); com nó, passe
   * o `textValue`, que dá o nome acessível e entra na contagem ("Itens, 12").
   */
  label: ReactNode;
  /** O texto do `label` quando ele não é texto: nome acessível da aba. */
  textValue?: string;
  /** Ícone antes do rótulo. Decorativo: fica fora do nome acessível. */
  icon?: ReactNode;
  /**
   * Contagem ao lado do rótulo (itens, faturas); número tabular. Entra no nome
   * acessível da aba ("Itens, 12").
   */
  count?: number;
  /**
   * Aba desabilitada. Com texto, é o motivo: a aba segue focável nas setas,
   * mostra o motivo numa dica (mouse, foco e toque), é descrita como
   * "Indisponível: <motivo>" e não troca no clique nem no Enter.
   */
  disabled?: boolean | string;
  /** Painel da aba. Sem ele, a tela mostra o conteúdo por conta própria. */
  content?: ReactNode;
  /**
   * Destino da aba: ela vira link, desenhado pelo `linkRenderer` do kit, e
   * mantém o papel de aba. Com `currentPath` no `KitProvider`, a aba cujo
   * `href` casa a rota fica ativa (a de `href` mais longo; ver `exact`).
   * Desabilitada, não navega.
   */
  href?: string;
  /** Só casa a rota igual ao `href`, não as páginas dentro dele (a aba "Resumo" de `/pedidos/42`). */
  exact?: boolean;
}
```

## Usado em

- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `tabs`, `slots`, `itemProps`, `slots.tab`

## Citado pelos tipos

[TabsOwnProps](https://geminexus.github.io/Reactify/api/tipos/TabsOwnProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TabConfig.json](https://geminexus.github.io/Reactify/api/types/TabConfig.json).
