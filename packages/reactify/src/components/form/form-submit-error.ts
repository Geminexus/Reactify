/**
 * Erro que o `onSubmit` do `FormBuilder` lança para mostrar a falha do envio
 * no formulário. `fieldErrors` vai para o campo de mesmo `name`; o que não tem
 * campo visível no formulário (e o `formError`) vai para o erro geral, no topo.
 * O kit não conhece o formato de erro do servidor: o app converte o dele neste.
 */
export class FormSubmitError extends Error {
  readonly fieldErrors: Record<string, string>;
  readonly formError?: string;

  constructor({
    fieldErrors = {},
    formError,
  }: {
    fieldErrors?: Record<string, string>;
    formError?: string;
  }) {
    super(formError ?? Object.values(fieldErrors)[0] ?? "Não foi possível enviar o formulário.");
    this.name = "FormSubmitError";
    this.fieldErrors = fieldErrors;
    this.formError = formError;
  }
}
