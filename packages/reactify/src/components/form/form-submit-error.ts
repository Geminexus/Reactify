/**
 * Erro que o `onSubmit` do `FormBuilder` lança para mostrar a falha do envio
 * no formulário. `fieldErrors` vai para o campo de mesmo `name`: um texto, ou
 * uma lista (o campo mostra o primeiro e os demais no selo "+N"). O que não
 * tem campo visível no formulário (e o `formError`) vai para o erro geral, no
 * topo. Sem campo nem `formError`, o topo mostra a mensagem do kit
 * (`messages.formSubmitError`, no idioma do `KitProvider`).
 * O kit não conhece o formato de erro do servidor: o app converte o dele neste.
 *
 * @example
 * throw new FormSubmitError({ fieldErrors: { sku: ["SKU já cadastrado", "Use só letras e números"] } });
 */
export class FormSubmitError extends Error {
  readonly fieldErrors: Record<string, string | readonly string[]>;
  readonly formError?: string;

  constructor({
    fieldErrors = {},
    formError,
  }: {
    fieldErrors?: Record<string, string | readonly string[]>;
    formError?: string;
  }) {
    // O texto à vista sai do formulário, no idioma dele; o `message` do erro é
    // só o primeiro texto que veio, para log.
    const [first] = Object.values(fieldErrors).flatMap((value) =>
      typeof value === "string" ? [value] : value,
    );
    super(formError ?? first ?? "");
    this.name = "FormSubmitError";
    this.fieldErrors = fieldErrors;
    this.formError = formError;
  }
}
