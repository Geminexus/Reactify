import { createContext, memo, useContext, useEffect, useMemo, useState } from "react";
import { motion, type MotionProps } from "motion/react";
import { Controller, useWatch } from "react-hook-form";

import type { ColSpan, FieldConfig } from "./field-types";
import type { KitBreakpoint, Responsive } from "../../lib/breakpoints";
import { useKit } from "../../lib/kit-provider";
import { responsiveClasses, type ResponsiveTables } from "../../lib/responsive-classes";
import { useResponsiveScope, type ResponsiveScope } from "../../lib/responsive-scope";
import { rendererFor } from "./field-registry";
import { textFieldTypes } from "./empty-text";
import { fieldErrorMessages } from "./field-error-messages";
import { fieldRequired } from "./form-visibility";
import { describedBy, FieldFrame, useFieldClassNames } from "./fields/field-frame";
import type { FormGridController } from "./use-form-controller";
import { EASING, MOTION } from "../../foundations/motion";
import { cn } from "../../lib/utils";

// Classes completas para o Tailwind enxergar (não montar `md:col-span-${n}`).
const colSpanClasses: Record<"base" | KitBreakpoint, Record<ColSpan, string>> = {
  base: {
    1: "col-span-1",
    2: "col-span-2",
    3: "col-span-3",
    4: "col-span-4",
    5: "col-span-5",
    6: "col-span-6",
    7: "col-span-7",
    8: "col-span-8",
    9: "col-span-9",
    10: "col-span-10",
    11: "col-span-11",
    12: "col-span-12",
  },
  sm: {
    1: "sm:col-span-1",
    2: "sm:col-span-2",
    3: "sm:col-span-3",
    4: "sm:col-span-4",
    5: "sm:col-span-5",
    6: "sm:col-span-6",
    7: "sm:col-span-7",
    8: "sm:col-span-8",
    9: "sm:col-span-9",
    10: "sm:col-span-10",
    11: "sm:col-span-11",
    12: "sm:col-span-12",
  },
  md: {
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
  },
  lg: {
    1: "lg:col-span-1",
    2: "lg:col-span-2",
    3: "lg:col-span-3",
    4: "lg:col-span-4",
    5: "lg:col-span-5",
    6: "lg:col-span-6",
    7: "lg:col-span-7",
    8: "lg:col-span-8",
    9: "lg:col-span-9",
    10: "lg:col-span-10",
    11: "lg:col-span-11",
    12: "lg:col-span-12",
  },
  xl: {
    1: "xl:col-span-1",
    2: "xl:col-span-2",
    3: "xl:col-span-3",
    4: "xl:col-span-4",
    5: "xl:col-span-5",
    6: "xl:col-span-6",
    7: "xl:col-span-7",
    8: "xl:col-span-8",
    9: "xl:col-span-9",
    10: "xl:col-span-10",
    11: "xl:col-span-11",
    12: "xl:col-span-12",
  },
};

const colSpanContainerClasses: Record<"base" | KitBreakpoint, Record<ColSpan, string>> = {
  base: colSpanClasses.base,
  sm: {
    1: "@kit-sm:col-span-1",
    2: "@kit-sm:col-span-2",
    3: "@kit-sm:col-span-3",
    4: "@kit-sm:col-span-4",
    5: "@kit-sm:col-span-5",
    6: "@kit-sm:col-span-6",
    7: "@kit-sm:col-span-7",
    8: "@kit-sm:col-span-8",
    9: "@kit-sm:col-span-9",
    10: "@kit-sm:col-span-10",
    11: "@kit-sm:col-span-11",
    12: "@kit-sm:col-span-12",
  },
  md: {
    1: "@kit-md:col-span-1",
    2: "@kit-md:col-span-2",
    3: "@kit-md:col-span-3",
    4: "@kit-md:col-span-4",
    5: "@kit-md:col-span-5",
    6: "@kit-md:col-span-6",
    7: "@kit-md:col-span-7",
    8: "@kit-md:col-span-8",
    9: "@kit-md:col-span-9",
    10: "@kit-md:col-span-10",
    11: "@kit-md:col-span-11",
    12: "@kit-md:col-span-12",
  },
  lg: {
    1: "@kit-lg:col-span-1",
    2: "@kit-lg:col-span-2",
    3: "@kit-lg:col-span-3",
    4: "@kit-lg:col-span-4",
    5: "@kit-lg:col-span-5",
    6: "@kit-lg:col-span-6",
    7: "@kit-lg:col-span-7",
    8: "@kit-lg:col-span-8",
    9: "@kit-lg:col-span-9",
    10: "@kit-lg:col-span-10",
    11: "@kit-lg:col-span-11",
    12: "@kit-lg:col-span-12",
  },
  xl: {
    1: "@kit-xl:col-span-1",
    2: "@kit-xl:col-span-2",
    3: "@kit-xl:col-span-3",
    4: "@kit-xl:col-span-4",
    5: "@kit-xl:col-span-5",
    6: "@kit-xl:col-span-6",
    7: "@kit-xl:col-span-7",
    8: "@kit-xl:col-span-8",
    9: "@kit-xl:col-span-9",
    10: "@kit-xl:col-span-10",
    11: "@kit-xl:col-span-11",
    12: "@kit-xl:col-span-12",
  },
};

const colSpanTables: ResponsiveTables<ColSpan> = {
  screen: colSpanClasses,
  container: colSpanContainerClasses,
};

/** De onde vêm os breakpoints do `colSpan` e qual é o de celular. */
export interface ColSpanClassOptions {
  /** `screen` (padrão, `md:`) ou `container` (`@kit-md:`). */
  scope?: ResponsiveScope;
  /** O breakpoint de celular do atalho `mobile` (padrão `md`). */
  mobileBreakpoint?: KitBreakpoint;
}

/**
 * As classes da largura na grade. O número vale a partir de `md` (abaixo, a
 * linha inteira); o objeto, por breakpoint, e sem `base` a célula ocupa a linha
 * abaixo do primeiro breakpoint dado. `{ mobile: n }` vale `n` abaixo do
 * breakpoint de celular e a linha inteira dele para cima. Sem `colSpan`, a
 * linha inteira. No escopo de contêiner, as variantes `@kit-md:`.
 */
export function colSpanClass(
  colSpan: ColSpan | Responsive<ColSpan> | undefined,
  options: ColSpanClassOptions = {},
): string {
  const { scope = "screen", mobileBreakpoint } = options;
  const table = colSpanTables[scope];
  if (colSpan === undefined) return table.base[12] ?? "";
  const normalized = typeof colSpan === "number" ? { md: colSpan } : colSpan;
  // Sem `base`, o fallback (a linha inteira) vale abaixo do primeiro breakpoint.
  return responsiveClasses(normalized, colSpanTables, {
    scope,
    mobileBreakpoint,
    fallback: 12,
    label: "colSpan",
  });
}

/**
 * O `colSpanClass` com o escopo (`ResponsiveScopeProvider`) e o breakpoint de
 * celular (`display.mobileBreakpoint`) em vigor.
 */
export function useColSpanClass(colSpan: ColSpan | Responsive<ColSpan> | undefined): string {
  const scope = useResponsiveScope();
  const { mobileBreakpoint } = useKit().display;
  return colSpanClass(colSpan, { scope, mobileBreakpoint });
}

/**
 * O estado do formulário inteiro (`disabled` e `readonly` do `FormBuilder`),
 * lido por cada campo e pelos botões da seção repetível. Quem monta o
 * `FormBody` o provê; cada campo soma o próprio (`disabled` da config, que
 * também aceita função dos valores).
 */
export const FormStateContext = createContext({ disabled: false, readonly: false });

/** `id` do controle de um campo, derivado do formulário e do caminho. */
export function controlId(formId: string, name: string) {
  return `${formId}-${name.replaceAll(".", "-")}`;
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
export function fieldPresence(): MotionProps {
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

/**
 * A célula do campo na grade do `FormBuilder`, com o `className` da config.
 * Na tentativa de envio com erro, a célula do campo com erro treme
 * (`motion-shake`); as duas classes alternam a cada tentativa para a animação
 * recomeçar sem remontar o campo. O erro que aparece depois, ao digitar, não
 * treme: só conta o erro do momento da tentativa. Nada espera o fim da
 * animação.
 *
 * A largura vem do `colSpan` (`colSpanClass`): o número vale a partir de
 * `md` (768px; abaixo, a linha inteira), e para trocá-la pelo `className`
 * use o mesmo prefixo `md:`; o objeto dá uma largura por breakpoint. Dentro
 * de um escopo de contêiner (`Drawer`, painel do `SplitLayout`; `Card` e `Dialog` por opt-in), os
 * breakpoints são os do contêiner (`@kit-md:`).
 *
 * Em `memo`: digitar num campo não redesenha a célula dos outros. Todas as
 * props são estáveis (o `controller` só muda numa tentativa com erro ou com
 * os erros gerais; a `field` é a da config).
 */
export const FieldCell = memo(function FieldCell({
  controller,
  field,
  name,
  formId,
}: {
  controller: FormGridController;
  field: FieldConfig;
  /** Caminho no formulário (no item repetido, `nome.índice.campo`). */
  name: string;
  formId: string;
}) {
  const attempt = controller.invalidAttempt;
  const width = useColSpanClass(field.colSpan);
  const [shake, setShake] = useState({ attempt, invalid: false });
  if (shake.attempt !== attempt) {
    setShake({ attempt, invalid: controller.form.getFieldState(name).invalid });
  }
  return (
    <motion.div
      {...fieldPresence()}
      className={cn(
        "min-w-0 overflow-clip [overflow-clip-margin:3px]",
        width,
        shake.invalid && (attempt % 2 === 0 ? "motion-shake" : "motion-shake-again"),
        field.className,
      )}
    >
      <div className="pb-5">
        <FieldSlot controller={controller} field={field} name={name} formId={formId} />
      </div>
    </motion.div>
  );
});

function FieldSlot({
  controller,
  field,
  name,
  formId,
}: {
  controller: FormGridController;
  field: FieldConfig;
  name: string;
  formId: string;
}) {
  // O renderizador recebe a config com o caminho inteiro (o `name` do item
  // repetido é relativo ao item).
  const config = useMemo(() => (field.name === name ? field : { ...field, name }), [field, name]);
  const id = controlId(formId, name);
  // O controle próprio (`component`) não tem moldura: o FormBuilder desenha o
  // rótulo, a ajuda e o erro em volta dele, com as partes da chave `Field`.
  const classNames = useFieldClassNames(config.classNames);
  // O valor vem do `useWatch` sem padrão, não do `control.value`: este cai de
  // volta no valor inicial quando o campo vira `undefined` (o vazio de número,
  // data e autocomplete), e o campo limpo voltaria a mostrar o valor antigo.
  const value = useWatch({ control: controller.form.control, name });
  // O `disabled` e o `required` do campo podem ser função dos valores (como o `show`): só
  // então a célula assina todos os valores; sem função, digitar num vizinho
  // não a redesenha. O estado do formulário vale para todo campo.
  const values = useWatch({
    control: controller.form.control,
    disabled: typeof config.disabled !== "function" && typeof config.required !== "function",
  });
  const form = useContext(FormStateContext);
  const fieldDisabled =
    typeof config.disabled === "function" ? config.disabled(values) : config.disabled === true;
  const disabled = form.disabled || fieldDisabled;
  const readonly = form.readonly || config.readonly === true;
  // Obrigatório pelo schema ou pelo `required` da config (fixo ou por condição).
  const required = controller.isRequired(name) || fieldRequired(config, values) !== false;
  // O `required` por condição que deixa de valer leva junto o erro que ele
  // pôs: sem isso, a mensagem do envio reprovado ficaria num campo que já
  // não é obrigatório, até a pessoa editar o campo ou enviar de novo.
  const conditionRequired =
    typeof config.required === "function" && fieldRequired(config, values) !== false;
  const { form: fieldForm } = controller;
  useEffect(() => {
    if (typeof config.required !== "function" || conditionRequired) return;
    if (fieldForm.getFieldState(name).error?.type === "required") fieldForm.clearErrors(name);
  }, [config.required, conditionRequired, fieldForm, name]);
  // O vazio de texto (`""`) entra no formulário como `undefined`: é o que o
  // `.optional()` aceita, e digitar e apagar volta ao valor inicial. No form do
  // app (`FormSections`), o valor vai como o campo o emite.
  const emptyAsUndefined = !controller.appForm && textFieldTypes.has(config.type);
  return (
    <Controller
      control={controller.form.control}
      name={name}
      render={({ field: control, fieldState }) => {
        const error = fieldErrorMessages(fieldState.error);
        const onChange = emptyAsUndefined
          ? (next: unknown) => control.onChange(next === "" ? undefined : next)
          : control.onChange;
        if (config.component) {
          const Custom = config.component;
          const custom = (
            <Custom
              id={id}
              name={name}
              value={value}
              onChange={onChange}
              onBlur={control.onBlur}
              error={error}
              describedBy={
                config.customErrorHandling
                  ? undefined
                  : describedBy(id, { hint: config.hint, error })
              }
              disabled={disabled}
              readonly={readonly}
            />
          );
          // O foco do envio com erro chega ao controle que leva o `id`.
          const focusTarget = { focus: () => document.getElementById(id)?.focus() };
          return (
            <div ref={(node) => control.ref(node ? focusTarget : null)}>
              {config.customErrorHandling ? (
                custom
              ) : (
                <FieldFrame
                  id={id}
                  label={config.label}
                  labelPlacement={config.labelPlacement}
                  hint={config.hint}
                  error={error}
                  required={required}
                  disabled={disabled}
                  classNames={classNames}
                >
                  {custom}
                </FieldFrame>
              )}
            </div>
          );
        }
        const Renderer = rendererFor(config);
        return (
          <Renderer
            config={config}
            id={id}
            value={value}
            onChange={onChange}
            onBlur={control.onBlur}
            inputRef={control.ref}
            error={error}
            disabled={disabled}
            readonly={readonly}
            required={required}
            uploads={controller.uploadsOf(name)}
          />
        );
      }}
    />
  );
}
