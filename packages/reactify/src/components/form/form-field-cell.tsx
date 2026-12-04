import { createContext, useContext, useMemo, useState } from "react";
import { motion, type MotionProps } from "motion/react";
import { Controller, useWatch } from "react-hook-form";

import type { ColSpan, FieldConfig } from "./field-types";
import { rendererFor } from "./field-registry";
import { textFieldTypes } from "./empty-text";
import { fieldErrorMessages } from "./field-error-messages";
import { describedBy, FieldFrame, useFieldClassNames } from "./fields/field-frame";
import type { FormController } from "./use-form-controller";
import { EASING, MOTION } from "../../foundations/motion";
import { cn } from "../../lib/utils";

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

/**
 * A célula do campo na grade do `FormBuilder`, com o `className` da config.
 * Na tentativa de envio com erro, a célula do campo com erro treme
 * (`motion-shake`); as duas classes alternam a cada tentativa para a animação
 * recomeçar sem remontar o campo. O erro que aparece depois, ao digitar, não
 * treme: só conta o erro do momento da tentativa. Nada espera o fim da
 * animação.
 *
 * A largura vem do `colSpan` a partir de `md` (768px; abaixo, a linha
 * inteira): para trocá-la pelo `className`, use o mesmo prefixo `md:`.
 */
export function FieldCell({
  controller,
  field,
  name,
  formId,
}: {
  controller: FormController;
  field: FieldConfig;
  /** Caminho no formulário (no item repetido, `nome.índice.campo`). */
  name: string;
  formId: string;
}) {
  const attempt = controller.invalidAttempt;
  const [shake, setShake] = useState({ attempt, invalid: false });
  if (shake.attempt !== attempt) {
    setShake({ attempt, invalid: controller.form.getFieldState(name).invalid });
  }
  return (
    <motion.div
      {...fieldPresence()}
      className={cn(
        "col-span-12 min-w-0 overflow-clip [overflow-clip-margin:3px]",
        colSpanClass[field.colSpan ?? 12],
        shake.invalid && (attempt % 2 === 0 ? "motion-shake" : "motion-shake-again"),
        field.className,
      )}
    >
      <div className="pb-5">
        <FieldSlot controller={controller} field={field} name={name} formId={formId} />
      </div>
    </motion.div>
  );
}

function FieldSlot({
  controller,
  field,
  name,
  formId,
}: {
  controller: FormController;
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
  // O `disabled` do campo pode ser função dos valores (como o `show`). O
  // `FormBody` já redesenha tudo a cada mudança, então ler os valores aqui não
  // custa outra rodada. O estado do formulário vale para todo campo.
  const values = useWatch({ control: controller.form.control });
  const form = useContext(FormStateContext);
  const fieldDisabled =
    typeof config.disabled === "function" ? config.disabled(values) : config.disabled === true;
  const disabled = form.disabled || fieldDisabled;
  const readonly = form.readonly || config.readonly === true;
  const required = controller.isRequired(name);
  // O vazio de texto (`""`) entra no formulário como `undefined`: é o que o
  // `.optional()` aceita, e digitar e apagar volta ao valor inicial.
  const emptyAsUndefined = textFieldTypes.has(config.type);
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
