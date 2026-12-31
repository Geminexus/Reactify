import { zodResolver } from "@hookform/resolvers/zod";
import {
  get,
  set,
  type FieldErrors,
  type FieldValues,
  type Resolver,
  type UseFormReturn,
} from "react-hook-form";
import type { z } from "zod";

import type { FieldConfig } from "./field-types";
import { sectionFields, type FormSection, type RepeatConfig } from "./form-sections";
import { conditionalPaths, hiddenPaths, isHiddenPath, requiredFailures } from "./form-visibility";
import type { useFormUploads } from "./use-form-uploads";
import type { FormSubmitError } from "./form-submit-error";
import { assertOmittable, omitPath } from "./omit-path";
import { isOptionalPath } from "./schema-paths";
import type { createKitErrorMap } from "../../lib/error-map";
import { deepEqual } from "../../lib/deep-equal";
import { errorDetail } from "../../lib/error-detail";
import { warnOnce } from "../../lib/dev-warning";
import { leafEntries, mergeDeep } from "../../lib/form-base";
import type { ValidateOn } from "./use-form-controller";

// O resolver, os erros do envio e a base do `useFormController`. Interno.

/** O que o `handle` (estável) e os avisos de fora leem na hora da chamada. */
export interface LatestOptions {
  schema: z.ZodObject;
  sections: FormSection[];
  component: "FormBuilder" | "FormDialog";
  validateOn: ValidateOn;
  onDirtyChange?: (dirty: boolean) => void;
  onSubmitError?: (error: unknown) => string | void;
  submitAction?: () => Promise<boolean>;
}

/**
 * Põe os erros de um campo: o primeiro em `message`, a lista inteira em
 * `types` (o campo mostra o primeiro e os demais no "+N"). Lista vazia limpa.
 */
export function applyFieldError(
  form: UseFormReturn<FieldValues>,
  name: string,
  value: string | readonly string[],
) {
  const list = errorList(value);
  if (list.length === 0) {
    form.clearErrors(name);
    return;
  }
  form.setError(name, {
    type: "server",
    message: list[0],
    ...(list.length > 1 && { types: { server: list } }),
  });
}

/**
 * O texto do `onSubmitError` para o topo. Se ele próprio lança, o topo fica
 * com a mensagem do kit, e a falha dele vai ao console em dev.
 */
function describeSubmitError(
  onSubmitError: ((error: unknown) => string | void) | undefined,
  error: unknown,
) {
  try {
    return onSubmitError?.(error);
  } catch (failure) {
    if (process.env.NODE_ENV !== "production") console.error(failure);
    return undefined;
  }
}

/** Os textos de um erro de campo, um ou vários. */
export function errorList(value: string | readonly string[]) {
  return typeof value === "string" ? [value] : [...value];
}

/** `nome.índice.campo` de um item que existe numa seção repetível. */
function isRepeatItemField(repeats: readonly RepeatConfig[], name: string, values: FieldValues) {
  return repeats.some((repeat) => {
    const prefix = `${repeat.name}.`;
    if (!name.startsWith(prefix)) return false;
    const [index, field, ...rest] = name.slice(prefix.length).split(".");
    const items: unknown = get(values, repeat.name);
    return (
      rest.length === 0 &&
      /^\d+$/.test(index) &&
      Array.isArray(items) &&
      Number(index) < items.length &&
      repeat.fields.some((candidate) => candidate.name === field)
    );
  });
}

/**
 * O resolver do formulário: o escondido por `show` (do campo, da repetível ou
 * da seção) sai do schema antes do `zodResolver`. O envio de arquivo em
 * andamento ou que falhou bloqueia o campo, montado ou não; o escondido não
 * bloqueia. O erro do schema, quando há, vale mais: é o que a pessoa corrige
 * primeiro.
 */
export function buildResolver(
  schema: z.ZodObject,
  deps: {
    latest: { readonly current: LatestOptions };
    errorMapRef: { readonly current: ReturnType<typeof createKitErrorMap> };
    uploads: () => ReturnType<typeof useFormUploads>;
    /** A mensagem do kit para o obrigatório vazio, lida na hora de validar. */
    requiredMessage: () => string;
  },
): Resolver<FieldValues> {
  return async (values, context, options) => {
    const hidden = hiddenPaths(deps.latest.current.sections, values);
    const effective = hidden.reduce<z.ZodObject>(
      (current, name) => omitPath(current, name),
      schema,
    );
    const resolve = zodResolver(effective, {
      error: deps.errorMapRef.current,
    }) as unknown as Resolver<FieldValues>;
    const result = await resolve(values, context, options);
    const uploads = deps.uploads();
    const blocked = uploads
      .names()
      .filter((name) => !isHiddenPath(hidden, name))
      .flatMap((name) => {
        const message = uploads.blockFor(name, values);
        return message ? [{ name, message, type: "blocked" }] : [];
      });
    // O `required` da config (obrigatório por condição): o campo vazio reprova
    // com a mensagem dada ou a do kit. O erro do schema, se houver, vale mais.
    const missing = requiredFailures(
      sectionFields(deps.latest.current.sections),
      values,
      hidden,
      get,
    ).map(({ name, message }) => ({
      name,
      message: message ?? deps.requiredMessage(),
      type: "required",
    }));
    const extra = [...missing, ...blocked];
    if (extra.length === 0) return result;
    const errors = { ...result.errors };
    for (const { name, message, type } of extra) {
      if (!get(errors, name)) set(errors, name, { type, message });
    }
    return { values: {}, errors };
  };
}

/**
 * Põe os erros do `FormSubmitError` nos campos que existem e aparecem; o de
 * campo que não existe (ou está escondido) vai para o erro geral, porque a
 * mensagem não pode sumir. Devolve o primeiro campo com erro e os gerais.
 */
export function applySubmitError(
  error: FormSubmitError,
  context: {
    form: UseFormReturn<FieldValues>;
    sections: readonly FormSection[];
    fields: readonly FieldConfig[];
    repeats: readonly RepeatConfig[];
  },
) {
  const { form, sections, fields, repeats } = context;
  const current = form.getValues();
  const hidden = hiddenPaths(sections, current);
  const names = new Set(fields.map((field) => field.name));
  const general = error.formError ? [error.formError] : [];
  let first: string | undefined;
  for (const [name, value] of Object.entries(error.fieldErrors)) {
    if (errorList(value).length === 0) continue;
    const exists = names.has(name) || isRepeatItemField(repeats, name, current);
    if (exists && !isHiddenPath(hidden, name)) {
      applyFieldError(form, name, value);
      first ??= name;
    } else {
      general.push(...errorList(value));
    }
  }
  return { first, general };
}

/**
 * Em desenvolvimento, avisa quando o envio reprovou num campo que a pessoa não
 * consegue editar (desabilitado ou só leitura): o erro não tem como ser
 * corrigido, e o schema deve aceitar o campo vazio nesse caso.
 */
export function warnDisabledFieldErrors(
  fields: readonly FieldConfig[],
  errors: FieldErrors<FieldValues>,
  values: FieldValues,
) {
  for (const field of fields) {
    if (!get(errors, field.name)) continue;
    const disabled =
      typeof field.disabled === "function" ? field.disabled(values) : field.disabled === true;
    if (!disabled && field.readonly !== true) continue;
    const state = disabled ? "desabilitado" : "só leitura";
    warnOnce(
      `O campo "${field.name}" está ${state} e reprovou na validação; torne-o opcional no schema (\`.optional()\`/\`superRefine\`) quando ele fica ${state}.`,
    );
  }
}

/**
 * Na montagem, os caminhos que um `show` esconde (do campo, da repetível ou da
 * seção): caminho que o schema não tem falha já (não no envio); chave
 * obrigatória avisa em dev, porque escondida ela não chega ao `onSubmit` e o
 * tipo deve dizer isso.
 */
export function checkShowFields(
  schema: z.ZodObject,
  sections: readonly FormSection[],
  component: "FormBuilder" | "FormDialog",
) {
  for (const name of conditionalPaths(sections)) {
    assertOmittable(schema, name);
    if (isOptionalPath(schema, name) !== false) continue;
    warnOnce(
      `${component} "${name}": o campo tem \`show\` (dele, da repetível ou da seção) e é obrigatório no schema; escondido, ele não chega ao \`onSubmit\`. Use \`.optional()\` na chave.`,
    );
  }
}

/** Os caminhos folha cujo valor difere entre os dois objetos (igualdade profunda). */
export function changedLeaves(before: Record<string, unknown>, after: Record<string, unknown>) {
  const paths = new Set([...leafEntries(before), ...leafEntries(after)].map(([path]) => path));
  return [...paths].filter((path) => !deepEqual(get(before, path), get(after, path)));
}

/** `target` com o valor de `source` em cada caminho folha dado; nenhum dos dois muda. */
export function withLeavesFrom(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
  paths: readonly string[],
) {
  return paths.reduce((current, path) => {
    const patch = path
      .split(".")
      .reduceRight<unknown>((inner, key) => ({ [key]: inner }), get(source, path));
    return mergeDeep(current, patch as Record<string, unknown>);
  }, target);
}

/**
 * Depois de um envio que deu certo, o enviado vira a base; os valores na
 * tela ficam (a pessoa pode ter editado no meio do envio). `sent` é a cópia
 * funda tirada no começo: a edição feita no meio, num campo aninhado ou num
 * item de repetível, não entra na base, porque o servidor não a recebeu.
 *
 * A base parte da viva, não do retrato do render, e as folhas que mudaram
 * nela durante o envio valem mais que o enviado: o `setValues(..., { dirty:
 * false })` do id que o servidor devolveu, um `defaultValues` novo.
 */
export function sentAsBase(
  form: UseFormReturn<FieldValues>,
  sent: FieldValues,
  base: { atSubmit: FieldValues; now: FieldValues },
) {
  const written = changedLeaves(base.atSubmit, base.now);
  form.reset(withLeavesFrom(mergeDeep(base.now, sent), base.now, written), { keepValues: true });
}

/**
 * O texto do topo para a falha que não é `FormSubmitError`: o do
 * `onSubmitError`; sem ele, o detalhe que o servidor mandou (`errorDetail`);
 * sem nenhum dos dois, a mensagem do kit.
 */
export function unexpectedErrorText(
  describe: ((error: unknown) => string | void) | undefined,
  error: unknown,
  fallback: string,
): string {
  const custom = describeSubmitError(describe, error);
  return typeof custom === "string" && custom !== "" ? custom : (errorDetail(error) ?? fallback);
}
