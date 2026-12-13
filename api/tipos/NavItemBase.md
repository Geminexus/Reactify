# NavItemBase

O que todo item da navegação tem: chave, rótulo, contagens, motivo de
indisponível e o gancho de teste.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface NavItemBase {
  /** Chave estável; o kit compara o `activeId` com ela. */
  id: string;
  /**
   * Rótulo do item: texto ou nó (`<>Pedidos <Tag /></>`). Quando não é texto,
   * passe também o `textValue`. Na `BottomNav`, a palavra que não cabe corta
   * com reticências só no rótulo em texto; em nó, o WebKit corta seco, sem "…".
   */
  label: ReactNode;
  /**
   * O texto do rótulo quando ele é um nó: nome acessível no rail, dica,
   * inicial (item sem ícone) e a largura do rótulo na `BottomNav`. Sem ele,
   * um rótulo em nó gera `console.error` em dev, na peça que precisa do texto.
   */
  textValue?: string;
  /** Contagem de pendências (aprovações, falhas novas); `0` não aparece. */
  badge?: number;
  /**
   * Total informativo ("12 artistas"); `0` não aparece. Na lista aberta é um
   * número discreto à direita, sem fundo, na cor do item (parte `count` do
   * `classNames`); no rail e na `BottomNav`, o selo sobre o ícone. O nome
   * acessível sai "Artistas, 12" (`navItemTotal`). Com `badge` positivo, o
   * `badge` vence em todos os modos e o `count` não aparece: a pendência é o
   * que pede atenção.
   */
  count?: number;
  /**
   * Item indisponível: fica visível com `aria-disabled="true"`, focável, sem
   * agir e nunca ativo. Em texto, é o motivo: o leitor de tela o lê como
   * descrição e a dica o mostra (mouse, foco e toque). Vale em link, ação e
   * grupo (o grupo desabilitado não abre).
   */
  disabled?: boolean | string;
  /** Vai no elemento interativo do item (o link, o botão do grupo ou da ação). */
  "data-testid"?: string;
}
```

## Citado pelos tipos

[NavAction](https://geminexus.github.io/Reactify/api/tipos/NavAction.md), [NavChildGroup](https://geminexus.github.io/Reactify/api/tipos/NavChildGroup.md), [NavChildLink](https://geminexus.github.io/Reactify/api/tipos/NavChildLink.md), [NavGroup](https://geminexus.github.io/Reactify/api/tipos/NavGroup.md), [NavLink](https://geminexus.github.io/Reactify/api/tipos/NavLink.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/NavItemBase.json](https://geminexus.github.io/Reactify/api/types/NavItemBase.json).
