# FieldOption

Opção de select, radio, checkbox e autocomplete. O `value` é o que vai no
formulário. `T` é o objeto da API de onde a opção saiu (`item`).

```tsx
import type { FieldOption } from "@geminexus/reactify";
```

## Definição

```ts
interface FieldOption<T = unknown> {
  value: FieldOptionValue;
  /**
   * Rótulo da opção; aceita nó (ícone, selo, ênfase). Quando não é texto, dê
   * o `textValue`: o select o usa no gatilho e na busca por letra, e o
   * autocomplete, no texto do campo e no filtro.
   */
  label: ReactNode;
  /**
   * O texto da opção quando o `label` é nó. Vira também o nome acessível da
   * opção: o que mais o nó desenha (um selo "novo") não entra no nome.
   */
  textValue?: string;
  /** Texto de apoio sob o rótulo da opção, em `text-meta`. */
  description?: ReactNode;
  /**
   * Ícone antes do rótulo, no desenho padrão dos quatro campos (decorativo:
   * `aria-hidden`). Com `renderItem`, quem desenha decide.
   */
  icon?: ReactNode;
  /**
   * Não se escolhe: a opção aparece esmaecida, com `aria-disabled`. Um texto
   * é o motivo, que aparece legível como a linha de apoio da opção (no lugar
   * da `description`) e é lido junto com o nome.
   */
  disabled?: boolean | string;
  /**
   * Cabeçalho do grupo na lista do `select`: as opções do mesmo grupo ficam
   * juntas num `role="group"` com esse nome, na ordem da primeira aparição.
   * Texto, ou nó com o texto (`FieldOptionGroup`). O radio e o autocomplete
   * não agrupam.
   */
  group?: string | FieldOptionGroup;
  /**
   * O objeto original da API, quando as `options` são lidas por
   * `optionLabel`/`optionValue`: o `renderItem` chega ao avatar e aos dados
   * dele. Vazio nas opções no formato do kit e nos textos.
   */
  item?: T;
}
```

Tipos do kit citados: [FieldOptionGroup](https://geminexus.github.io/Reactify/api/tipos/FieldOptionGroup.md), [FieldOptionValue](https://geminexus.github.io/Reactify/api/tipos/FieldOptionValue.md).

## Usado em

- [AutocompleteField](https://geminexus.github.io/Reactify/api/AutocompleteField.md): `filter`, `loadOptions`, `loadOption`
- [CheckboxField](https://geminexus.github.io/Reactify/api/CheckboxField.md): `options`

## Citado pelos tipos

[AutocompleteSource](https://geminexus.github.io/Reactify/api/tipos/AutocompleteSource.md), [FieldOptionRender](https://geminexus.github.io/Reactify/api/tipos/FieldOptionRender.md), [FieldOptions](https://geminexus.github.io/Reactify/api/tipos/FieldOptions.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FieldOption.json](https://geminexus.github.io/Reactify/api/types/FieldOption.json).
