# RepeatOf

Seção repetível do array no caminho `K` de `V`.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface RepeatOf<V extends FieldValues, K extends ArrayPath<V>> {
  type: "repeat";
  /** O array no formulário; cada campo do item fica em `nome.índice.campo`. */
  name: K;
  /** Os campos de um item, com `name` relativo ao item (`campo`, não `itens.0.campo`). */
  fields: ItemFieldConfig<
    FieldConfig<FieldArray<V, K> extends FieldValues ? FieldArray<V, K> : never>
  >[];
  /** Mínimo de itens: no mínimo, o remover some. O limite em si é regra do schema. */
  min?: number;
  /** Máximo de itens: no máximo, o adicionar some. */
  max?: number;
  /**
   * Itens na abertura, quando o valor inicial não traz o array. Padrão: o
   * `min` (ou nenhum). Cada um nasce como o `newItem`.
   */
  initialCount?: number;
  /**
   * Os valores do item novo (adicionar, `initialCount` e `min`): um objeto
   * (cada item recebe uma cópia) ou uma função, chamada a cada item. O que
   * falta começa vazio.
   */
  newItem?: Partial<Item<V, K>> | (() => Partial<Item<V, K>>);
  /** Rótulo do botão de adicionar; padrão `messages.addItem` ("Adicionar"). */
  addLabel?: string;
  /**
   * Título do item; padrão `messages.repeatItemTitle` ("Item 1"). Texto também
   * nomeia os botões de remover e mover do item.
   */
  renderItemTitle?: (ctx: RepeatItemContext<Item<V, K>>) => ReactNode;
  /** Ações próprias do item, antes do remover: duplicar, mover, o que o item pedir. */
  renderItemActions?: (ctx: RepeatItemActions<Item<V, K>>) => ReactNode;
  /** Botões de subir e descer em cada item (o primeiro não sobe, o último não desce). */
  sortable?: boolean;
  /**
   * Função pura dos valores: `false` esconde a seção repetível inteira e tira
   * o array da validação e do envio, como o `show` de um campo.
   */
  show?: (values: V) => boolean;
}
```

Tipos do kit citados: [FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md), [Item](https://geminexus.github.io/Reactify/api/tipos/Item.md), [ItemFieldConfig](https://geminexus.github.io/Reactify/api/tipos/ItemFieldConfig.md), [RepeatItemActions](https://geminexus.github.io/Reactify/api/tipos/RepeatItemActions.md), [RepeatItemContext](https://geminexus.github.io/Reactify/api/tipos/RepeatItemContext.md).

## Citado pelos tipos

[RepeatConfig](https://geminexus.github.io/Reactify/api/tipos/RepeatConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/RepeatOf.json](https://geminexus.github.io/Reactify/api/types/RepeatOf.json).
