import {
  useId,
  useMemo,
  type ComponentPropsWithoutRef,
  type FormEvent,
  type ReactNode,
  type Ref,
} from "react";
import { FormProvider, useWatch } from "react-hook-form";
import type { z } from "zod";

import { Alert, type AlertProps } from "../feedback/alert/alert";
import type { FormBuilderPart, FormBuilderSlotProps } from "./form-builder";
import { FormStateContext } from "./form-field-cell";
import { FormSectionView } from "./form-grid";
import type { FormSection } from "./form-sections";
import { dependsOnValues, firstVisibleSection } from "./form-visibility";
import type { FormController } from "./use-form-controller";
import { mergeSlotProps, type ClassNames, type SlotProps } from "../../lib/customization";
import { useKit } from "../../lib/kit-provider";
import { cn } from "../../lib/utils";

interface FormBodyProps<S extends z.ZodObject> {
  controller: FormController;
  /** Ref do `<form>`, para quem precisa chamar `requestSubmit()`. */
  formElementRef?: Ref<HTMLFormElement>;
  /** Conteúdo antes de tudo no formulário (a barra de salvar no topo). */
  before?: ReactNode;
  /** As seções desenhadas agora (no wizard, as da etapa atual). */
  sections: FormSection<z.infer<S>>[];
  id?: string;
  /** Troca o envio padrão (o `FormDialog` decide entre avançar de etapa e enviar). */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  children?: ReactNode;
  className?: string;
  /** Aqui entram `section` e `error`; `actions` e `submit` são do `FormBuilder`. */
  classNames?: ClassNames<FormBuilderPart>;
  /** O `disabled` do formulário, para todo campo (ver `FormBuilderProps`). */
  disabled?: boolean;
  /** O `readonly` do formulário, para todo campo (ver `FormBuilderProps`). */
  readonly?: boolean;
  /** Nível do título das seções (ver `FormBuilderProps.headingLevel`). */
  headingLevel?: 2 | 3;
  /** As props nativas do `<form>` (`data-*`, `aria-*`, eventos); o que o kit põe vence. */
  formProps?: ComponentPropsWithoutRef<"form">;
  /** O `slotProps` do formulário (`card` e `saveErrorAlert` valem aqui). */
  slotProps?: SlotProps<FormBuilderSlotProps>;
}

/**
 * O `<form>` em si: erro geral no topo, seções em grade de 12 colunas. Os
 * valores de todo o formulário só são acompanhados (e o corpo só redesenha a
 * cada tecla) quando alguma entrada tem `show` ou é conteúdo. Interno do kit:
 * o `FormBuilder` e o `FormDialog` o desenham, a raiz não o exporta.
 */
export function FormBody<S extends z.ZodObject>({
  controller,
  formElementRef,
  before,
  sections,
  id,
  onSubmit,
  children,
  className,
  classNames,
  disabled = false,
  readonly = false,
  headingLevel = 3,
  formProps,
  slotProps,
}: FormBodyProps<S>) {
  const generatedId = useId();
  const formId = id ?? generatedId;
  const { formErrors, submit } = controller;
  const { messages } = useKit();
  const values = useWatch({
    control: controller.form.control,
    disabled: !dependsOnValues(sections as FormSection[]),
  });
  const state = useMemo(() => ({ disabled, readonly }), [disabled, readonly]);
  const firstVisible = firstVisibleSection(sections as FormSection[], values);
  const repeatClassNames = {
    item: classNames?.repeatItem,
    title: classNames?.repeatItemTitle,
    add: classNames?.repeatAdd,
    grid: classNames?.grid,
    sectionToggle: classNames?.sectionToggle,
  };

  return (
    // O `FormProvider` deixa o `component` de um campo ler e escrever os
    // vizinhos pelo `useFormContext` do react-hook-form.
    <FormProvider {...controller.form}>
      <FormStateContext.Provider value={state}>
        <form
          {...formProps}
          data-slot="form-builder"
          ref={formElementRef}
          id={formId}
          noValidate
          onSubmit={onSubmit ?? submit}
          className={cn("flex flex-col gap-6", className)}
        >
          {before}
          {formErrors.length > 0 && (
            <Alert
              {...mergeSlotProps<AlertProps>(
                { className: classNames?.error },
                slotProps?.saveErrorAlert,
              )}
              tone="danger"
              title={messages.formSaveErrorTitle}
            >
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
          {(sections as FormSection[]).map((section, index) => (
            <FormSectionView
              key={section.id ?? index}
              controller={controller}
              section={section}
              formId={formId}
              values={values}
              level={headingLevel}
              sectionClassName={classNames?.section}
              first={index === firstVisible}
              repeatClassNames={repeatClassNames}
              cardProps={slotProps?.card}
              repeatCardProps={slotProps?.repeatItemCard}
            />
          ))}
          {children}
        </form>
      </FormStateContext.Provider>
    </FormProvider>
  );
}
