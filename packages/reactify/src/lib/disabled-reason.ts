/**
 * O motivo de um `disabled` que aceita texto (`boolean | string`): o texto,
 * quando não é vazio; senão `undefined`. Interno: o `Button`, a ação
 * (`disabledReason` do `ActionMenu`) e a navegação (`disabledReason` de
 * `shell/nav/nav`) leem o motivo por aqui.
 */
export function disabledReasonText(disabled: boolean | string | undefined): string | undefined {
  return typeof disabled === "string" && disabled !== "" ? disabled : undefined;
}
