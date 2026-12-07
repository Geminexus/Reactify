# FormBuilderHandle

O formulário visto de fora, pelo `formRef` do `FormBuilder` (e do
`FormDialog`). As funções não mudam de identidade entre renderizações.

```tsx
import type { FormBuilderHandle } from "@geminexus/reactify";
```

## Definição

```ts
interface FormBuilderHandle<V extends FieldValues = FieldValues> {
  /** Nova base (isDirty volta a false). Sem argumento, volta à base atual. */
  reset(values?: DefaultValues<V>): void;
  /** Valida tudo, mostra os erros e devolve se passou. */
  validate(): Promise<boolean>;
  /** Tira os erros dos campos e o erro geral do topo. */
  resetValidation(): void;
  /** Escreve nos campos; conta como alteração (dirty: false para não contar). */
  setValues(values: DeepPartial<V>, options?: { dirty?: boolean }): void;
  /** Os valores como estão nos campos (antes do schema transformar). */
  getValues(): V;
  /**
   * Erros nos campos, por caminho (`itens.0.qtd`). Uma lista mostra o
   * primeiro e os demais no selo "+N". Caminho fora do schema avisa em dev.
   */
  setErrors(errors: Record<string, string | readonly string[]>): void;
  /** Há alteração em relação à base. */
  isDirty(): boolean;
  /**
   * O envio do botão: valida (sem os campos escondidos por `show`), passa
   * pelo schema, chama o `onSubmit` e faz do enviado a base. Devolve `true`
   * só se validou e o `onSubmit` não lançou; `false`, sem enviar, com o
   * formulário desabilitado, só leitura, carregando os valores, já enviando
   * ou (no `FormDialog`) com a caixa fechada ou antes da última etapa. No
   * `FormDialog`, o envio que dá certo fecha a caixa, como o botão.
   */
  submit(): Promise<boolean>;
}
```

## Usado em

- [FormBuilder](https://geminexus.github.io/Reactify/api/FormBuilder.md): `formRef`
- [FormDialog](https://geminexus.github.io/Reactify/api/FormDialog.md): `formRef`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/FormBuilderHandle.json](https://geminexus.github.io/Reactify/api/types/FormBuilderHandle.json).
