import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, type MotionProps } from "motion/react";
import { Controller, useWatch } from "react-hook-form";
import type { DefaultValues } from "react-hook-form";
import type { z } from "zod";

import { Button, SUCCESS_VISIBLE_MS } from "../actions/button/button";
import { Alert } from "../feedback/alert/alert";
import type { ColSpan, FieldConfig, FormSection } from "./field-types";
import { rendererFor } from "./field-registry";
import { isFieldVisible, useFormController, type FormController } from "./use-form-controller";
import { EASING, MOTION } from "../../foundations/motion";
import { cn } from "../../lib/utils";
import { useKit } from "../../lib/kit-provider";

export interface FormBuilderProps<S extends z.ZodObject> {
  /** Validação inteira: o schema Zod do contrato (gerado pelo Orval, quando existe). */
  schema: S;
  sections: FormSection<z.infer<S>>[];
  defaultValues?: DefaultValues<z.infer<S>>;
  /**
   * Envia os valores já validados. Para mostrar erro do servidor no campo,
   * lance `FormSubmitError`; o que não tem campo vai para o erro geral.
   */
  onSubmit: (values: z.infer<S>) => Promise<void>;
  /** `id` do `<form>`, para um botão de fora enviar com `form={id}`. */
  id?: string;
  /** Rótulo do botão de enviar no fim do formulário; sem ele, o botão fica de fora. */
  submitLabel?: string;
}

// Classes completas para o Tailwind enxergar (não montar `md:col-span-${n}`).
const colSpanClass: Record<ColSpan, string> = {
  1: "md:col-span-1",
  2: "md:col-span-2",
  3: "md:col-span-3",
  4: "md:col-span-4",
  5: "md:col-span-5",
  6: "md:col-span-6",
  7: "md:col-span-7",
  8: "md:col-span-8",
  9: "md:col-span-9",
  10: "md:col-span-10",
  11: "md:col-span-11",
  12: "md:col-span-12",
};

/**
 * Formulário a partir de seções e campos tipados, validado pelo schema Zod.
 * Formulário repetitivo usa este; o caso complexo se escreve à mão com os
 * mesmos campos do kit. A config não carrega regra de negócio: `show` é a
 * única lógica, uma função pura dos valores.
 */
export function FormBuilder<S extends z.ZodObject>({
  schema,
  sections,
  defaultValues,
  onSubmit,
  id,
  submitLabel,
}: FormBuilderProps<S>) {
  // Conta os envios que deram certo; zero = sem sucesso à vista. Um envio
  // novo zera a conta, e o sucesso dele reinicia o tempo.
  const [successCount, setSuccessCount] = useState(0);
  const controller = useFormController({
    schema,
    sections,
    defaultValues,
    onSubmit,
    onSubmitted: () => setSuccessCount((count) => count + 1),
  });
  const submitting = controller.form.formState.isSubmitting;

  // O sucesso fica à vista por um instante e o botão volta ao normal.
  useEffect(() => {
    if (successCount === 0) return;
    const timer = setTimeout(() => setSuccessCount(0), SUCCESS_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [successCount]);

  // Um envio novo apaga o sucesso anterior: se ele falhar, o "Salvo" não
  // volta nem é anunciado de novo.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    setSuccessCount(0);
    void controller.submit(event);
  };

  return (
    <FormBody controller={controller} sections={sections} id={id} onSubmit={submit}>
      {submitLabel && (
        <div className="flex justify-end">
          <Button
            type="submit"
            variant="flat"
            color="primary"
            loading={submitting}
            success={successCount > 0}
          >
            {submitLabel}
          </Button>
        </div>
      )}
    </FormBody>
  );
}

interface FormBodyProps<S extends z.ZodObject> {
  controller: FormController;
  /** As seções desenhadas agora (no wizard, as da etapa atual). */
  sections: FormSection<z.infer<S>>[];
  id?: string;
  /** Troca o envio padrão (o `FormDialog` decide entre avançar de etapa e enviar). */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  children?: ReactNode;
}

/** O `<form>` em si: erro geral no topo, seções em grade de 12 colunas. Uso interno do kit. */
export function FormBody<S extends z.ZodObject>({
  controller,
  sections,
  id,
  onSubmit,
  children,
}: FormBodyProps<S>) {
  const generatedId = useId();
  const formId = id ?? generatedId;
  const { form, formErrors, submit } = controller;
  const { messages } = useKit();
  const values = useWatch({ control: form.control });

  return (
    <form id={formId} noValidate onSubmit={onSubmit ?? submit} className="flex flex-col gap-6">
      {formErrors.length > 0 && (
        <Alert tone="danger" title={messages.formSaveErrorTitle}>
          {formErrors.length === 1 ? (
            formErrors[0]
          ) : (
            <ul className="ml-4 list-disc">
              {formErrors.map((message, index) => (
                <li key={index}>{message}</li>
              ))}
            </ul>
          )}
        </Alert>
      )}
      {sections.map((section, index) => (
        <section
          key={section.id ?? index}
          aria-labelledby={section.title ? `${formId}-section-${index}` : undefined}
          className={cn("flex flex-col gap-4", index > 0 && "border-t border-border pt-6")}
        >
          {section.title && (
            <header className="flex flex-col gap-1">
              <h3 id={`${formId}-section-${index}`} className="text-title font-semibold">
                {section.title}
              </h3>
              {section.description && (
                <p className="text-ui text-muted-foreground">{section.description}</p>
              )}
            </header>
          )}
          {/* Sem `gap-y`: o vão entre linhas é o `pb-5` de cada campo, que entra
              na altura animada e recolhe junto quando o campo sai. A margem
              negativa tira o vão da última linha. */}
          <div className="-mb-5 grid grid-cols-12 gap-x-4 empty:mb-0">
            <AnimatePresence initial={false}>
              {(section.fields as FieldConfig[])
                .filter((field) => isFieldVisible(field, values))
                .map((field) => (
                  <motion.div
                    key={field.name}
                    {...fieldPresence()}
                    className={cn(
                      "col-span-12 min-w-0 overflow-clip [overflow-clip-margin:3px]",
                      colSpanClass[field.colSpan ?? 12],
                    )}
                  >
                    <div className="pb-5">
                      <FieldSlot controller={controller} field={field} formId={formId} />
                    </div>
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>
        </section>
      ))}
      {children}
    </form>
  );
}

/**
 * Campo que aparece ou some por `show`: a altura vai de 0 ao tamanho do
 * conteúdo com fade (duração base, `--ease-enter`) e volta na saída (duração
 * rápida, `--ease-exit`). O `motion.div` não leva margem nem padding vertical:
 * a altura 0 não desceria abaixo deles e a saída terminaria num salto.
 *
 * `overflow: clip` recorta o campo enquanto a altura anda; a margem de 3px
 * (a largura do anel de foco) deixa o anel aparecer inteiro. Os tokens são
 * lidos a cada render: no movimento reduzido viram 0 e a troca é direta.
 */
function fieldPresence(): MotionProps {
  return {
    initial: { height: 0, opacity: 0 },
    animate: { height: "auto", opacity: 1 },
    exit: {
      height: 0,
      opacity: 0,
      transition: { duration: MOTION.fast / 1000, ease: EASING.exit },
    },
    transition: { duration: MOTION.base / 1000, ease: EASING.enter },
  };
}

function FieldSlot({
  controller,
  field,
  formId,
}: {
  controller: FormController;
  field: FieldConfig;
  formId: string;
}) {
  const Renderer = rendererFor(field);
  return (
    <Controller
      control={controller.form.control}
      name={field.name}
      render={({ field: control, fieldState }) => (
        <Renderer
          config={field}
          id={`${formId}-${field.name.replaceAll(".", "-")}`}
          value={control.value}
          onChange={control.onChange}
          onBlur={control.onBlur}
          inputRef={control.ref}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
