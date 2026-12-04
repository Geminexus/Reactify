import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  get,
  set,
  useForm,
  type DefaultValues,
  type FieldErrors,
  type FieldValues,
  type Resolver,
  type UseFormReturn,
} from "react-hook-form";
import type { z } from "zod";

import type { FieldConfig, FieldUploads } from "./field-types";
import {
  sectionFields,
  sectionRepeats,
  withRepeatDefaults,
  type FormSection,
  type RepeatConfig,
} from "./form-sections";
import { useFormUploads } from "./use-form-uploads";
import { FormSubmitError } from "./form-submit-error";
import { assertOmittable, omitPath } from "./omit-path";
import { isOptionalPath } from "./schema-paths";
import { createKitErrorMap } from "../../lib/error-map";
import { warnOnce } from "../../lib/dev-warning";
import { useKit } from "../../lib/kit-provider";

export interface FormControllerOptions<S extends z.ZodObject> {
  schema: S;
  sections: FormSection<z.infer<S>>[];
  /** Parcial em qualquer nível (objeto aninhado incluso). */
  defaultValues?: DefaultValues<z.infer<S>>;
  onSubmit: (values: z.infer<S>) => Promise<void>;
  /** Chamado depois de um envio que deu certo (o `FormDialog` fecha aqui). */
  onSubmitted?: () => void;
}

export interface FormController {
  form: UseFormReturn<FieldValues>;
  fields: FieldConfig[];
  /** Erros gerais do último envio (sem campo visível para mostrar). */
  formErrors: string[];
  submit: (event?: React.BaseSyntheticEvent) => Promise<void>;
  /** O envio dos arquivos de um campo (ver `FieldUploads`). */
  uploadsOf: (name: string) => FieldUploads;
  /**
   * Quantas tentativas de envio (ou de avançar etapa) acharam erro. Cada uma
   * faz os campos com erro tremerem e abre a seção recolhida que tem erro.
   */
  invalidAttempt: number;
  /**
   * Conta uma tentativa com erro e desenha na hora (`flushSync`): a seção
   * recolhida já está aberta quando o foco procura o primeiro campo com erro.
   */
  revealInvalid: () => void;
  /**
   * O campo do caminho é obrigatório no schema (`isOptionalPath` dá `false`).
   * Caminho que o schema não conhece não é obrigatório. Liga o `aria-required`
   * e a marca do rótulo.
   */
  isRequired: (name: string) => boolean;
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
 * Em desenvolvimento, avisa quando o envio reprovou num campo que a pessoa não
 * consegue editar (desabilitado ou só leitura): o erro não tem como ser
 * corrigido, e o schema deve aceitar o campo vazio nesse caso.
 */
function warnDisabledFieldErrors(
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

/** Campo visível para os valores atuais (`show` ausente = sempre). */
export function isFieldVisible(field: FieldConfig, values: FieldValues) {
  return field.show ? field.show(values) : true;
}

/**
 * Coração do `FormBuilder` e do `FormDialog`: react-hook-form com
 * `zodResolver`. A tela nunca chama `useForm`; quem tem `FormDialog` monta
 * este hook acima do diálogo, para nada se perder ao trocar de modo.
 *
 * Campo com `show` falso sai da validação: o schema roda sem a chave
 * (`omitPath`, que desce em nome com ponto), então o valor escondido não
 * bloqueia o envio nem chega ao `onSubmit`. `show` num schema com
 * refine/superRefine no objeto do caminho falha na montagem.
 *
 * O envio dos arquivos de cada campo (`uploadsOf`, `useFormUploads`) mora
 * aqui, não no campo: o bloqueio que ele causa (arquivo do valor enviando ou
 * com envio que falhou) segue o estado do envio, não a montagem do campo.
 * Voltar de etapa no `FormDialog` ou esconder e mostrar por `show` não o
 * apaga, e o envio que termina com o campo desmontado atualiza o estado. O
 * bloqueio entra na validação como erro do campo, menos com o campo
 * escondido por `show`.
 *
 * O que bloqueia o envio além das regras do schema:
 * - **data em digitação:** o campo de data põe no valor um `Date` inválido
 *   enquanto o texto não é uma data aceita. Quem barra é o `z.date()` do
 *   schema do consumidor; um schema sem `z.date()` na chave deixa passar.
 * - **arquivo:** o resolver dá erro no campo enquanto um arquivo do valor
 *   está enviando ou teve o envio falho (o erro some quando o envio termina
 *   bem ou o arquivo sai do valor).
 *
 * A validação junta todos os erros de cada campo (`criteriaMode: "all"`),
 * não só o primeiro. Seção repetível sem array no valor inicial começa com os
 * itens vazios dela (`withRepeatDefaults`), sem contar como alteração. Erro
 * do servidor em `nome.índice.campo` de um item que existe vai para o campo.
 *
 * Envio repetido (Enter de novo com o botão em "carregando", que só fica
 * `aria-disabled`) é ignorado enquanto o anterior não termina.
 */
export function useFormController<S extends z.ZodObject>({
  schema,
  sections,
  defaultValues,
  onSubmit,
  onSubmitted,
}: FormControllerOptions<S>): FormController {
  const fields = sectionFields(sections as FormSection[]);
  // Falha na montagem, não no envio: schema que não aceita `omit` no caminho.
  for (const field of fields) if (field.show) assertOmittable(schema, field.name);

  // O resolver lê a config mais recente sem recriar o formulário.
  const { messages, locale } = useKit();
  const errorMapRef = useRef(createKitErrorMap(messages, locale));
  const fieldsRef = useRef(fields);
  const repeats = sectionRepeats(sections as FormSection[]);
  const repeatsRef = useRef(repeats);
  useEffect(() => {
    fieldsRef.current = fields;
    repeatsRef.current = repeats;
    errorMapRef.current = createKitErrorMap(messages, locale);
  });

  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  });

  const resolver: Resolver<FieldValues> = async (values, context, options) => {
    const hidden = fieldsRef.current
      .filter((field) => !isFieldVisible(field, values))
      .map((field) => field.name);
    const effective = hidden.reduce<z.ZodObject>(
      (current, name) => omitPath(current, name),
      schema,
    );
    const resolve = zodResolver(effective, {
      error: errorMapRef.current,
    }) as unknown as Resolver<FieldValues>;
    const result = await resolve(values, context, options);
    // O envio de arquivo em andamento ou que falhou bloqueia o campo, montado
    // ou não; o campo escondido por `show` não bloqueia. O erro do schema,
    // quando há, vale mais: é o que a pessoa corrige primeiro.
    const blocked = uploads
      .names()
      .filter((name) => !hidden.includes(name))
      .flatMap((name) => {
        const message = uploads.blockFor(name, values);
        return message ? [{ name, message }] : [];
      });
    if (blocked.length === 0) return result;
    const errors = { ...result.errors };
    for (const { name, message } of blocked) {
      if (!get(errors, name)) set(errors, name, { type: "blocked", message });
    }
    return { values: {}, errors };
  };

  const form = useForm<FieldValues>({
    resolver,
    defaultValues: withRepeatDefaults(
      sections as FormSection[],
      defaultValues,
    ) as DefaultValues<FieldValues>,
    // Todos os erros de cada campo (não só o primeiro): o campo mostra o
    // primeiro e os demais no selo "+N".
    criteriaMode: "all",
  });
  const uploads = useFormUploads(form, messagesRef);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [invalidAttempt, setInvalidAttempt] = useState(0);
  const revealInvalid = () => flushSync(() => setInvalidAttempt((count) => count + 1));

  const submitting = useRef(false);
  const handleSubmit = form.handleSubmit(
    async (values) => {
      setFormErrors([]);
      try {
        await onSubmit(values as z.infer<S>);
      } catch (error) {
        if (!(error instanceof FormSubmitError)) {
          // Falha que não é `FormSubmitError`: a mensagem genérica do kit.
          setFormErrors([messages.formSubmitError]);
          return;
        }
        const current = form.getValues();
        const visible = new Set(
          fieldsRef.current.filter((field) => isFieldVisible(field, current)).map((f) => f.name),
        );
        const general = error.formError ? [error.formError] : [];
        let first: string | undefined;
        for (const [name, message] of Object.entries(error.fieldErrors)) {
          if (visible.has(name) || isRepeatItemField(repeatsRef.current, name, current)) {
            form.setError(name, { type: "server", message });
            first ??= name;
          } else {
            // Campo que não existe (ou está escondido) no formulário: a mensagem
            // não pode sumir, vai para o erro geral.
            general.push(message);
          }
        }
        // Erro sem campo e sem mensagem geral: ainda assim a pessoa vê o motivo.
        if (first === undefined && general.length === 0) general.push(error.message);
        setFormErrors(general);
        if (first !== undefined) {
          // Abre a seção recolhida antes de levar o foco ao campo.
          revealInvalid();
          form.setFocus(first);
        }
        return;
      }
      onSubmitted?.();
      // O react-hook-form chama o `onInvalid` antes de levar o foco ao primeiro
      // campo com erro: a seção recolhida abre a tempo.
    },
    (errors) => {
      warnDisabledFieldErrors(fieldsRef.current, errors, form.getValues());
      revealInvalid();
    },
  );

  const submit = async (event?: React.BaseSyntheticEvent) => {
    event?.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    try {
      await handleSubmit(event);
    } finally {
      submitting.current = false;
    }
  };

  return {
    form,
    fields,
    formErrors,
    submit,
    uploadsOf: uploads.uploadsOf,
    invalidAttempt,
    revealInvalid,
    isRequired: (name) => isOptionalPath(schema, name) === false,
  };
}
