import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion, type MotionProps } from "motion/react";
import {
  Controller,
  get,
  useFieldArray,
  useFormState,
  useWatch,
  type FieldError,
  type FieldValues,
} from "react-hook-form";
import type { DefaultValues } from "react-hook-form";
import type { z } from "zod";

import { Button, SUCCESS_VISIBLE_MS } from "../actions/button/button";
import { Card } from "../content/card/card";
import { Alert } from "../feedback/alert/alert";
import { Section } from "../shell/section/section";
import type { ColSpan, FieldConfig } from "./field-types";
import { rendererFor } from "./field-registry";
import { fieldErrorMessages } from "./form-error-map";
import { describedBy, errorId, FieldErrorText, FieldFrame } from "./fields/field-frame";
import {
  sectionEntries,
  type FormEntry,
  type FormSection,
  type RepeatConfig,
} from "./form-sections";
import { isFieldVisible, useFormController, type FormController } from "./use-form-controller";
import { EASING, MOTION } from "../../foundations/motion";
import { cn } from "../../lib/utils";
import { useKit } from "../../lib/kit-provider";
import { KitIcon } from "../../lib/kit-icon";
import { Collapsible, CollapsibleContent } from "../../primitives/collapsible";

export interface FormBuilderProps<S extends z.ZodObject> {
  /** Validação inteira: o schema Zod do contrato (gerado a partir da API, quando existe). */
  schema: S;
  /**
   * Seções e campos do formulário, na ordem da tela: cada campo diz o `name`
   * (chave do schema), o tipo e o `colSpan` na grade de 12 colunas.
   */
  sections: FormSection<z.infer<S>>[];
  /** Valores iniciais dos campos; o que falta começa vazio. */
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
 *
 * Seções se aninham (`sections`) e podem ser recolhíveis; uma entrada
 * `type: "repeat"` é a seção repetível. Qualquer campo aceita `component`
 * (controle próprio). Campo com vários erros mostra o primeiro e o selo
 * "+N"; o envio com erro faz os campos com erro tremerem (fora do movimento
 * reduzido) e leva o foco ao primeiro.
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
  const { formErrors, submit } = controller;
  const { messages } = useKit();
  const values = useWatch({ control: controller.form.control });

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
      {(sections as FormSection[]).map((section, index) => (
        <FormSectionView
          key={section.id ?? index}
          controller={controller}
          section={section}
          formId={formId}
          values={values}
          level={3}
        />
      ))}
      {children}
    </form>
  );
}

interface SectionViewProps {
  controller: FormController;
  section: FormSection;
  formId: string;
  /** Valores atuais, para o `show` de cada campo. */
  values: FieldValues;
  /** Nível do título: `3` na seção do formulário, `4` nas de dentro. */
  level: 3 | 4;
}

/**
 * Uma seção do formulário, desenhada pela `Section` do kit: título e
 * descrição opcionais, os campos em grade e as seções de dentro. Recolhível,
 * o título vira o botão que a abre e fecha.
 */
function FormSectionView({ controller, section, formId, values, level }: SectionViewProps) {
  const content = (
    <>
      <EntryGrid controller={controller} entries={section.fields} formId={formId} values={values} />
      {section.sections?.map((child, index) => (
        <FormSectionView
          key={child.id ?? index}
          controller={controller}
          section={child}
          formId={formId}
          values={values}
          level={4}
        />
      ))}
    </>
  );
  if (section.collapsible) {
    return (
      <CollapsibleFormSection controller={controller} section={section} level={level}>
        {content}
      </CollapsibleFormSection>
    );
  }
  return (
    <Section title={section.title} description={section.description} headingLevel={level}>
      {content}
    </Section>
  );
}

/** Algum campo da seção (ou das de dentro) tem erro agora. */
function sectionHasError(section: FormSection, controller: FormController) {
  return sectionEntries([section]).some(
    (entry) => controller.form.getFieldState(entry.name).invalid,
  );
}

/**
 * Seção recolhível: o título é um botão de abrir e fechar (`aria-expanded`,
 * `aria-controls`). Recolher é só visual: o painel fica montado e escondido,
 * com os campos registrados e os valores intactos. A tentativa de envio com
 * erro dentro da seção recolhida a abre, antes de o foco ir ao campo.
 */
function CollapsibleFormSection({
  controller,
  section,
  level,
  children,
}: {
  controller: FormController;
  section: FormSection;
  level: 3 | 4;
  children: ReactNode;
}) {
  const panelId = useId();
  const [open, setOpen] = useState(true);
  // Abre na tentativa com erro (contada pelo `controller`), durante o render
  // que a conta: o foco só procura o campo depois.
  const [seenAttempt, setSeenAttempt] = useState(controller.invalidAttempt);
  if (seenAttempt !== controller.invalidAttempt) {
    setSeenAttempt(controller.invalidAttempt);
    if (!open && sectionHasError(section, controller)) setOpen(true);
  }
  const toggle = (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={panelId}
      onClick={() => setOpen(!open)}
      // 44px de alvo no celular; a partir de `sm`, a altura do título.
      className="-mx-1 inline-flex min-h-11 items-center gap-2 rounded-xs px-1 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:focus-outline-flush sm:min-h-0"
    >
      {section.title}
      <KitIcon
        name="expand"
        className={cn(
          "text-muted-foreground transition-transform duration-(--duration-fast) ease-enter [&_svg]:size-4!",
          !open && "-rotate-90",
        )}
      />
    </button>
  );
  return (
    <Section title={toggle} description={section.description} headingLevel={level}>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleContent id={panelId} keepMounted>
          <div className="flex flex-col gap-4">{children}</div>
        </CollapsibleContent>
      </Collapsible>
    </Section>
  );
}

/** Campos e seções repetíveis em grade de 12 colunas. */
function EntryGrid({
  controller,
  entries,
  formId,
  values,
}: {
  controller: FormController;
  entries: readonly FormEntry[];
  formId: string;
  values: FieldValues;
}) {
  return (
    // Sem `gap-y`: o vão entre linhas é o `pb-5` de cada campo, que entra na
    // altura animada e recolhe junto quando o campo sai. A margem negativa
    // tira o vão da última linha.
    <div className="-mb-5 grid grid-cols-12 gap-x-4 empty:mb-0">
      <AnimatePresence initial={false}>
        {entries.map((entry) => {
          if (entry.type === "repeat") {
            return (
              <div key={entry.name} className="col-span-12 min-w-0 pb-5">
                <RepeatEntry controller={controller} config={entry} formId={formId} />
              </div>
            );
          }
          if (!isFieldVisible(entry, values)) return null;
          return (
            <FieldCell
              key={entry.name}
              controller={controller}
              field={entry}
              name={entry.name}
              formId={formId}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/** `id` do controle de um campo, derivado do formulário e do caminho. */
function controlId(formId: string, name: string) {
  return `${formId}-${name.replaceAll(".", "-")}`;
}

/**
 * Seção repetível sobre o `useFieldArray`: cada item é um `Card` com título,
 * ações e o remover; os campos ficam em `nome.índice.campo`. O adicionar
 * some no `max` e o remover, no `min`. Adicionar leva o foco ao primeiro
 * campo do item novo (pelo próprio `useFieldArray`); remover o leva ao
 * primeiro campo do item anterior (ou do novo primeiro) e, sem item, ao
 * adicionar.
 */
function RepeatEntry({
  controller,
  config,
  formId,
}: {
  controller: FormController;
  config: RepeatConfig;
  formId: string;
}) {
  const { messages, icons } = useKit();
  const { control } = controller.form;
  const { fields: items, append, remove } = useFieldArray({ control, name: config.name });
  const { errors } = useFormState({ control, name: config.name });
  const addRef = useRef<HTMLButtonElement>(null);
  const min = config.min ?? 0;
  const canAdd = config.max === undefined || items.length < config.max;
  const canRemove = items.length > min;
  const firstField = config.fields[0]?.name;
  // Erro do array em si (o `min` do schema), não de um campo do item.
  const arrayError = get(errors, config.name) as (FieldError & { root?: FieldError }) | undefined;
  const arrayMessage = arrayError?.message ?? arrayError?.root?.message;
  const arrayId = controlId(formId, config.name);

  const removeAt = (index: number) => {
    // Desenha já sem o item, para o foco achar o campo que fica.
    flushSync(() => remove(index));
    const remaining = items.length - 1;
    if (remaining === 0 || firstField === undefined) {
      addRef.current?.focus();
      return;
    }
    const target = Math.max(index - 1, 0);
    document.getElementById(controlId(formId, `${config.name}.${target}.${firstField}`))?.focus();
  };

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, index) => (
        <RepeatItem
          key={item.id}
          title={config.renderItemTitle?.(index) ?? messages.repeatItemTitle(index + 1)}
          actions={
            <>
              {config.renderItemActions?.(index)}
              {canRemove && (
                <Button
                  variant="text"
                  color="neutral"
                  size="icon"
                  aria-label={messages.removeItem(index + 1)}
                  onClick={() => removeAt(index)}
                >
                  {icons.delete}
                </Button>
              )}
            </>
          }
        >
          <div className="-mb-5 grid grid-cols-12 gap-x-4">
            {/* O item entra inteiro, sem a altura de cada campo crescer de 0. */}
            <AnimatePresence initial={false}>
              {config.fields.map((field) => (
                <FieldCell
                  key={field.name}
                  controller={controller}
                  field={field}
                  name={`${config.name}.${index}.${field.name}`}
                  formId={formId}
                />
              ))}
            </AnimatePresence>
          </div>
        </RepeatItem>
      ))}
      {arrayMessage && <FieldErrorText id={arrayId} error={[arrayMessage]} />}
      {canAdd && (
        <Button
          ref={addRef}
          variant="outlined"
          color="neutral"
          // O erro do array (o mínimo de itens) descreve o botão que o resolve.
          aria-describedby={arrayMessage ? errorId(arrayId) : undefined}
          prependIcon={icons.add}
          className="self-start"
          onClick={() => append({})}
        >
          {config.addLabel ?? messages.addItem}
        </Button>
      )}
    </div>
  );
}

/** Um item da seção repetível: grupo nomeado pelo título, num `Card` compacto. */
function RepeatItem({
  title,
  actions,
  children,
}: {
  title: ReactNode;
  actions: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  return (
    <div role="group" aria-labelledby={titleId}>
      <Card density="compact">
        <div className="flex min-h-11 items-center justify-between gap-3 sm:min-h-9">
          <p id={titleId} className="min-w-0 text-ui font-medium text-foreground">
            {title}
          </p>
          <div className="flex shrink-0 items-center gap-1">{actions}</div>
        </div>
        {children}
      </Card>
    </div>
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

/**
 * A célula do campo na grade. Na tentativa de envio com erro, a célula do
 * campo com erro treme (`motion-shake`); as duas classes alternam a cada
 * tentativa para a animação recomeçar sem remontar o campo. O erro que
 * aparece depois, ao digitar, não treme: só conta o erro do momento da
 * tentativa. Nada espera o fim da animação.
 */
function FieldCell({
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
  // O valor vem do `useWatch` sem padrão, não do `control.value`: este cai de
  // volta no valor inicial quando o campo vira `undefined` (o vazio de número,
  // data e autocomplete), e o campo limpo voltaria a mostrar o valor antigo.
  const value = useWatch({ control: controller.form.control, name });
  return (
    <Controller
      control={controller.form.control}
      name={name}
      render={({ field: control, fieldState }) => {
        const error = fieldErrorMessages(fieldState.error);
        if (config.component) {
          const Custom = config.component;
          const custom = (
            <Custom
              id={id}
              name={name}
              value={value}
              onChange={control.onChange}
              onBlur={control.onBlur}
              error={error}
              describedBy={
                config.customErrorHandling
                  ? undefined
                  : describedBy(id, { hint: config.hint, error })
              }
              disabled={control.disabled ?? false}
              readonly={"readonly" in config && config.readonly === true}
            />
          );
          // O foco do envio com erro chega ao controle que leva o `id`.
          const focusTarget = { focus: () => document.getElementById(id)?.focus() };
          return (
            <div ref={(node) => control.ref(node ? focusTarget : null)}>
              {config.customErrorHandling ? (
                custom
              ) : (
                <FieldFrame id={id} label={config.label} hint={config.hint} error={error}>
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
            onChange={control.onChange}
            onBlur={control.onBlur}
            inputRef={control.ref}
            error={error}
            uploads={controller.uploadsOf(name)}
          />
        );
      }}
    />
  );
}
