# ListItemContent

O que um item mostra; a tela converte o registro nisto no `render`.

```tsx
import type { ListItemContent } from "@geminexus/reactify";
```

## Definição

```ts
interface ListItemContent {
  /** Chave estável do item. */
  id: string;
  title: string;
  /** Texto de apoio na linha de baixo, da coluna do título até a borda direita. */
  description?: string;
  /** Ícone, avatar ou miniatura (formas `media` e `grid`). */
  media?: ReactNode;
  /**
   * Tinge a placa da mídia com a via de um estado, para marcar um tipo de
   * registro (pedido, fatura…). É reforço: o ícone e o texto dizem o tipo;
   * a borda do item não muda.
   */
  accent?: ListAccent;
  /** Linha discreta com dados secundários (cliente, data, valor), sob a descrição. */
  details?: ReactNode;
  /**
   * Situação do registro: em geral um `Chip` (`variant="stamp"` na vitrine).
   * No contêiner largo fica ao lado das ações; abaixo de `sm` (640px de
   * contêiner), abaixo do texto.
   */
  status?: ReactNode;
  actions?: ReadonlyArray<ActionConfig>;
  /** Destino ao abrir o item; o título vira o link (o item todo é a área de clique). */
  href?: string;
  /**
   * Abre o item na mesma tela: o título vira um botão esticado, como o link
   * (o item todo é a área de clique; Enter e Espaço no título abrem). Vence o
   * `onItemClick` da lista. Com `href` junto, vale o `href` (aviso em dev).
   */
  onClick?: () => void;
  /**
   * Item atual (o aberto ao lado, o escolhido): o fundo de destaque neutro
   * (`accent`), fio interno no raio do item, título no peso 600 e
   * `aria-current="true"` para o leitor de tela. Marcada (caixa de seleção,
   * várias, como na tabela) = `muted`; atual (`aria-current`, uma) =
   * `accent` + fio.
   */
  selected?: boolean;
  /**
   * Item indisponível: sem link nem clique, e o menu de ações fica inerte
   * (desabilitado, fora do Tab). A mídia, o título e o menu esmaecem; o
   * carimbo (`status`) e a `description` ficam com o contraste normal. Diga
   * o motivo na `description` (sem ela, aviso em dev).
   */
  disabled?: boolean;
}
```

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ListAccent](https://geminexus.github.io/Reactify/api/tipos/ListAccent.md).

## Usado em

- [List](https://geminexus.github.io/Reactify/api/List.md): `render`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ListItemContent.json](https://geminexus.github.io/Reactify/api/types/ListItemContent.json).
