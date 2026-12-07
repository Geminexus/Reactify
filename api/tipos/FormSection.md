# FormSection

```tsx
import type { FormSection } from "@geminexus/reactify";
```

## Definição

```ts
interface FormSection<V extends FieldValues = FieldValues> {
  /** Obrigatório quando o `FormDialog` usa `steps` (as etapas citam as seções por id). */
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  /**
   * O título vira um botão que recolhe e abre a seção (começa aberta). Só
   * visual: os campos recolhidos seguem no formulário, com valor e validação.
   * Erro num campo da seção recolhida (envio, `validate()` ou `setErrors` do
   * `formRef`) a abre; no envio, o foco vai ao campo.
   */
  collapsible?: boolean;
  /**
   * Com `false`, a seção recolhível começa fechada; padrão `true`. Dar o
   * `defaultOpen` já faz a seção recolhível (dispensa o `collapsible`).
   */
  defaultOpen?: boolean;
  /**
   * Função pura dos valores: `false` esconde a seção (título, descrição e
   * tudo dentro) e tira os campos dela da validação e do envio, como o `show`
   * de cada campo. Seção cujas entradas estão todas escondidas também some.
   */
  show?: (values: V) => boolean;
  /** Classes da seção (somadas à parte `section` do `FormBuilder`). */
  className?: string;
  fields: FormEntry<V>[];
  /** Seções dentro desta, depois dos campos dela. */
  sections?: FormSection<V>[];
}
```

Tipos do kit citados: [FormEntry](https://geminexus.github.io/Reactify/api/tipos/FormEntry.md).

## Usado em

- [FormBuilder](https://geminexus.github.io/Reactify/api/FormBuilder.md): `sections`
- [FormDialog](https://geminexus.github.io/Reactify/api/FormDialog.md): `sections`
- [FormSections](https://geminexus.github.io/Reactify/api/FormSections.md): `sections`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FormSection.json](https://geminexus.github.io/Reactify/api/types/FormSection.json).
