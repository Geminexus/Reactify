import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type Resolver,
  type UseFormReturn,
} from "react-hook-form";
import type { z } from "zod";

import type { FieldConfig, FormSection } from "./field-types";
import { createFormErrorMap } from "./form-error-map";
import { FormSubmitError } from "./form-submit-error";
import { assertOmittable, omitPath } from "./omit-path";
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
}

function allFields(sections: FormSection<FieldValues>[]): FieldConfig[] {
  return sections.flatMap((section) => section.fields as FieldConfig[]);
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
  const fields = allFields(sections as FormSection<FieldValues>[]);
  // Falha na montagem, não no envio: schema que não aceita `omit` no caminho.
  for (const field of fields) if (field.show) assertOmittable(schema, field.name);

  // O resolver lê a config mais recente sem recriar o formulário.
  const { messages, locale } = useKit();
  const errorMapRef = useRef(createFormErrorMap(messages, locale));
  const fieldsRef = useRef(fields);
  useEffect(() => {
    fieldsRef.current = fields;
    errorMapRef.current = createFormErrorMap(messages, locale);
  });

  const resolver: Resolver<FieldValues> = (values, context, options) => {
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
    return resolve(values, context, options);
  };

  const form = useForm<FieldValues>({
    resolver,
    defaultValues: defaultValues as DefaultValues<FieldValues> | undefined,
  });
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const submitting = useRef(false);
  const handleSubmit = form.handleSubmit(async (values) => {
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
      let focused = false;
      for (const [name, message] of Object.entries(error.fieldErrors)) {
        if (visible.has(name)) {
          form.setError(name, { type: "server", message }, { shouldFocus: !focused });
          focused = true;
        } else {
          // Campo que não existe (ou está escondido) no formulário: a mensagem
          // não pode sumir, vai para o erro geral.
          general.push(message);
        }
      }
      // Erro sem campo e sem mensagem geral: ainda assim a pessoa vê o motivo.
      if (!focused && general.length === 0) general.push(error.message);
      setFormErrors(general);
      return;
    }
    onSubmitted?.();
  });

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

  return { form, fields, formErrors, submit };
}
