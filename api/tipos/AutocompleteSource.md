# AutocompleteSource

De onde vêm as opções do autocomplete: uma lista fixa, filtrada no próprio
campo, ou o servidor, por `loadOptions`. Uma das duas, nunca as duas.

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
type AutocompleteSource =
  | (OptionsConfig & {
      /** Opções fixas; o texto digitado as filtra pelo rótulo. */
      options: FieldOptions<object>;
      /**
       * Decide se a opção aparece para o texto digitado. Recebe a opção já
       * normalizada, com `description`. Padrão: o rótulo contém o texto, sem
       * caixa nem acento.
       */
      filter?: (option: FieldOption, query: string) => boolean;
      loadOptions?: never;
      loadOption?: never;
      minQueryLength?: never;
    })
  | {
      options?: never;
      optionLabel?: never;
      optionValue?: never;
      /**
       * Busca as opções no servidor: ao abrir a lista (com o texto digitado
       * até ali, vazio na primeira vez) e a cada tecla com ela aberta. Vale a
       * resposta da busca mais recente; o campo fica `loading` enquanto ela
       * não chega, e o erro aparece na lista.
       */
      loadOptions: (query: string) => Promise<FieldOption[]>;
      /**
       * Quantas letras o texto precisa ter para `loadOptions` buscar. Abaixo
       * disso a lista mostra o estado vazio, sem buscar. Padrão 0 (busca ao
       * abrir).
       */
      minQueryLength?: number;
      /** Quem filtra é o servidor: `filter` vale só com `options`. */
      filter?: never;
      /**
       * Rótulo de um valor que nenhuma busca trouxe (valor inicial na edição).
       * Sem ela, o campo mostra o próprio valor. Recebe o valor com o tipo
       * guardado; uma função que só aceita texto (`(id: string) => …`) também
       * serve, para os valores que são sempre texto.
       */
      // Assinatura de método (parâmetro bivariante): aceita `(id: string) => …`.
      loadOption?(value: FieldOptionValue): Promise<FieldOption | null>;
    };
```

Tipos do kit citados: [FieldOption](https://geminexus.github.io/Reactify/api/tipos/FieldOption.md), [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md), [OptionsConfig](https://geminexus.github.io/Reactify/api/tipos/OptionsConfig.md).

## Citado pelos tipos

[FieldConfig](https://geminexus.github.io/Reactify/api/tipos/FieldConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AutocompleteSource.json](https://geminexus.github.io/Reactify/api/types/AutocompleteSource.json).
