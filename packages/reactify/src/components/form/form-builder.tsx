import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type Ref,
} from "react";
import { AnimatePresence } from "motion/react";
import { FormProvider, useWatch, type FieldValues } from "react-hook-form";
import type { DefaultValues } from "react-hook-form";
import type { z } from "zod";

import { Button, SUCCESS_VISIBLE_MS } from "../actions/button/button";
import { Card } from "../content/card/card";
import { Alert } from "../feedback/alert/alert";
import { SaveBar, useSaveBarPlacement, type SaveBarProps } from "../feedback/save-bar/save-bar";
import { FieldCell, FormStateContext } from "./form-field-cell";
import { sectionEntries, type FormEntry, type FormSection } from "./form-sections";
import { RepeatEntry } from "./form-repeat";
import {
  isFieldVisible,
  useFormController,
  type FormBuilderHandle,
  type FormController,
  type ValidateOn,
} from "./use-form-controller";
import { LoadError, LoadingFields, useDefaultsLoader } from "./form-loading";
import type { ClassNames } from "../../lib/customization";
import { cn } from "../../lib/utils";
import { useKit } from "../../lib/kit-provider";
import { useKitDefaults } from "../../lib/kit-defaults";
import { KitIcon } from "../../lib/kit-icon";
import { Collapsible, CollapsibleContent } from "../../primitives/collapsible";

// Fio no topo que separa uma seção da anterior; a primeira fica sem fio.
const sectionRuleClass = "border-t border-border pt-5 first:border-t-0 first:pt-0";

/**
 * Partes do `FormBuilder`: `section` (cada seção, inclusive as de dentro e as
 * recolhíveis), `error` (o aviso do erro geral no topo), `actions` (a linha
 * do botão de enviar) e `submit` (o botão). A raiz (o `<form>`) é o
 * `className`; os campos se customizam pela config (`className` e
 * `classNames` de cada campo).
 */
export const formBuilderParts = ["section", "error", "actions", "submit"] as const;
export type FormBuilderPart = (typeof formBuilderParts)[number];

export type { FormBuilderHandle, ValidateOn };

export interface FormBuilderProps<S extends z.ZodObject> {
  /** Validação inteira: o schema Zod do contrato (gerado a partir da API, quando existe). */
  schema: S;
  /**
   * Seções e campos do formulário, na ordem da tela: cada campo diz o `name`
   * (chave do schema), o tipo e o `colSpan` na grade de 12 colunas.
   */
  sections: FormSection<z.infer<S>>[];
  /**
   * Valores iniciais dos campos; o que falta começa vazio. O vazio de texto
   * (`""`) vira `undefined`. Mudar depois (dado que chegou) preenche os campos
   * que a pessoa não editou; objeto novo com o mesmo conteúdo não reinicia.
   */
  defaultValues?: DefaultValues<z.infer<S>>;
  /**
   * Valores iniciais buscados ao montar (no `FormDialog`, ao abrir), por cima
   * do `defaultValues`. Enquanto carrega, mostra o esqueleto; a falha mostra o
   * erro com "Tentar de novo". O que chega não conta como alteração.
   */
  loadDefaults?: () => Promise<DefaultValues<z.infer<S>>>;
  /**
   * Quando o campo valida: `"submit"` (padrão) no envio, e depois a cada
   * mudança; `"blur"` ao sair do campo; `"change"` a cada mudança. Campo com
   * erro sempre revalida quando o valor muda. Aceita padrão pelo
   * `KitDefaults` (chave `FormBuilder`).
   */
  validateOn?: ValidateOn;
  /**
   * Envia os valores já validados (síncrono ou `async`). Para mostrar erro do
   * servidor no campo, lance `FormSubmitError`; o que não tem campo vai para
   * o erro geral. Outro erro vai ao console em dev e o topo mostra a mensagem
   * do `onSubmitError` (ou a do kit).
   */
  onSubmit: (values: z.infer<S>) => void | Promise<void>;
  /**
   * Erro do `onSubmit` que não é `FormSubmitError` (rede, falha inesperada).
   * Devolva um texto para trocar a mensagem do topo; sem texto, fica a do
   * kit (`messages.formSubmitError`).
   */
  onSubmitError?: (error: unknown) => string | void;
  /**
   * Acesso de fora ao formulário (`FormBuilderHandle`): `reset`, `validate`,
   * `resetValidation`, `setValues`, `getValues`, `setErrors` e `isDirty`.
   * Dentro de um `component`, o `useFormContext` do react-hook-form também
   * lê e escreve os campos.
   */
  formRef?: Ref<FormBuilderHandle<z.infer<S>>>;
  /** Avisa quando o formulário passa a ter (ou deixa de ter) alteração pendente. */
  onDirtyChange?: (dirty: boolean) => void;
  /** `id` do `<form>`, para um botão de fora enviar com `form={id}`. */
  id?: string;
  /** Rótulo do botão de enviar no fim do formulário; sem ele, o botão fica de fora. */
  submitLabel?: string;
  /** Classes do `<form>`. */
  className?: string;
  /**
   * Classes por parte (`formBuilderParts`), somadas às do kit e às dos
   * padrões (chave `FormBuilder`); no conflito, vence a da instância.
   */
  classNames?: ClassNames<FormBuilderPart>;
  /**
   * Barra de salvar (`SaveBar`) ligada ao formulário: aparece com alteração
   * pendente (`isDirty`), Salvar envia pelo fluxo normal (valida e chama o
   * `onSubmit`) e Descartar volta ao que estava salvo. Um envio que dá certo
   * faz dos valores enviados a nova base. `true` usa a posição padrão; o
   * objeto aceita `placement`, `slots`, `className` e `classNames`. Os botões
   * de envio do formulário (`submitLabel`) seguem como estão.
   */
  saveBar?: boolean | Pick<SaveBarProps, "placement" | "slots" | "className" | "classNames">;
  /**
   * Formulário todo desabilitado: os campos esmaecem e não recebem edição, o
   * botão de enviar fica desabilitado e o envio é ignorado (também o Enter).
   * Os valores seguem no formulário. Cada campo também aceita o próprio
   * `disabled`, inclusive como função dos valores.
   */
  disabled?: boolean;
  /**
   * Formulário só para ler: os campos viram só leitura (valor visível,
   * selecionável e focável, sem edição), o botão de enviar e a `saveBar` não
   * aparecem e o envio é ignorado.
   */
  readonly?: boolean;
}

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
 *
 * `className` e `classNames` (`formBuilderParts`) aceitam padrão pelo
 * `KitProvider` e pelo `KitDefaults` (chave `FormBuilder`). Cada campo se
 * customiza pela config: `className` (a célula na grade) e `classNames` (as
 * partes da moldura, chave `Field`, e as próprias do tipo, com a chave dele).
 */
export function FormBuilder<S extends z.ZodObject>(allProps: FormBuilderProps<S>) {
  const {
    schema,
    sections,
    defaultValues,
    loadDefaults,
    validateOn,
    onSubmit,
    onSubmitError,
    formRef,
    onDirtyChange,
    id,
    submitLabel,
    className,
    classNames,
    saveBar,
    disabled = false,
    readonly = false,
  } = useKitDefaults("FormBuilder", allProps);
  // Conta os envios que deram certo; zero = sem sucesso à vista. Um envio
  // novo zera a conta, e o sucesso dele reinicia o tempo.
  const [successCount, setSuccessCount] = useState(0);
  const formElementRef = useRef<HTMLFormElement>(null);
  // Com `saveBar`, os valores crus (como estão nos campos, antes do schema
  // transformar) do último envio em andamento, para virarem a base se ele der
  // certo: a base parseada (`.trim()`, coerção) nunca bateria com a tela.
  const sentRef = useRef<FieldValues | null>(null);
  const controller = useFormController({
    schema,
    sections,
    defaultValues,
    onSubmit: async (values) => {
      if (saveBar) sentRef.current = controller.form.getValues();
      await onSubmit(values);
    },
    onSubmitted: () => {
      setSuccessCount((count) => count + 1);
      // O salvo vira a nova base: `isDirty` e Descartar passam a olhar para
      // ele. Os valores na tela ficam (a pessoa pode ter editado no meio do envio).
      if (saveBar && sentRef.current) {
        const { form } = controller;
        form.reset({ ...form.formState.defaultValues, ...sentRef.current }, { keepValues: true });
      }
    },
    onSubmitError,
    onDirtyChange,
    formRef,
    validateOn,
  });
  // Uma carga só, na montagem; sem `loadDefaults`, nada a carregar.
  const load = useDefaultsLoader({
    session: loadDefaults ? 1 : 0,
    controller,
    defaultValues,
    loadDefaults,
  });
  const submitting = controller.form.formState.isSubmitting;
  const dirty = controller.form.formState.isDirty;
  const saveBarProps = typeof saveBar === "object" ? saveBar : undefined;
  const saveBarPlacement = useSaveBarPlacement(saveBarProps?.placement);
  // Só leitura e desabilitado não têm o que salvar (o envio é ignorado): sem barra.
  const bar =
    saveBar && !readonly && !disabled ? (
      <SaveBar
        {...saveBarProps}
        placement={saveBarPlacement}
        // No topo, a barra passa por cima do conteúdo que rola, como a da `Page`.
        className={cn(saveBarPlacement === "top" && "z-20", saveBarProps?.className)}
        dirty={dirty}
        saving={submitting}
        onSave={() => formElementRef.current?.requestSubmit()}
        onReset={() => controller.form.reset()}
      />
    ) : null;

  // O sucesso fica à vista por um instante e o botão volta ao normal.
  useEffect(() => {
    if (successCount === 0) return;
    const timer = setTimeout(() => setSuccessCount(0), SUCCESS_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [successCount]);

  // Um envio novo apaga o sucesso anterior: se ele falhar, o "Salvo" não
  // volta nem é anunciado de novo.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    // Desabilitado ou só leitura: o envio (botão, Enter, `requestSubmit`) é ignorado.
    if (disabled || readonly) {
      event.preventDefault();
      return;
    }
    setSuccessCount(0);
    void controller.submit(event);
  };

  if (load.state === "loading") return <LoadingFields />;
  if (load.state === "error") return <LoadError onRetry={load.retry} />;
  return (
    <FormBody
      controller={controller}
      sections={sections}
      id={id}
      formElementRef={formElementRef}
      onSubmit={submit}
      className={className}
      classNames={classNames}
      disabled={disabled}
      readonly={readonly}
      before={saveBarPlacement === "top" ? bar : null}
    >
      {submitLabel && !readonly && (
        <div className={cn("flex justify-end", classNames?.actions)}>
          <Button
            type="submit"
            variant="flat"
            color="primary"
            disabled={disabled}
            loading={submitting}
            success={successCount > 0}
            className={classNames?.submit}
          >
            {submitLabel}
          </Button>
        </div>
      )}
      {saveBarPlacement !== "top" && bar}
    </FormBody>
  );
}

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
}

/** O `<form>` em si: erro geral no topo, seções em grade de 12 colunas. Uso interno do kit. */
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
}: FormBodyProps<S>) {
  const generatedId = useId();
  const formId = id ?? generatedId;
  const { formErrors, submit } = controller;
  const { messages } = useKit();
  const values = useWatch({ control: controller.form.control });
  const state = useMemo(() => ({ disabled, readonly }), [disabled, readonly]);

  return (
    // O `FormProvider` deixa o `component` de um campo ler e escrever os
    // vizinhos pelo `useFormContext` do react-hook-form.
    <FormProvider {...controller.form}>
      <FormStateContext.Provider value={state}>
        <form
          ref={formElementRef}
          id={formId}
          noValidate
          onSubmit={onSubmit ?? submit}
          className={cn("flex flex-col gap-6", className)}
        >
          {before}
          {formErrors.length > 0 && (
            <Alert tone="danger" title={messages.formSaveErrorTitle} className={classNames?.error}>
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
              sectionClassName={classNames?.section}
            />
          ))}
          {children}
        </form>
      </FormStateContext.Provider>
    </FormProvider>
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
  /** A parte `section` do `FormBuilder`, em toda seção (inclusive as de dentro). */
  sectionClassName?: string;
}

/**
 * Uma seção do formulário, desenhada pelo `Card` plain do kit: título e
 * descrição opcionais, os campos em grade e as seções de dentro. Recolhível,
 * o título vira o botão que a abre e fecha.
 */
function FormSectionView({
  controller,
  section,
  formId,
  values,
  level,
  sectionClassName,
}: SectionViewProps) {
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
          sectionClassName={sectionClassName}
        />
      ))}
    </>
  );
  if (section.collapsible) {
    return (
      <CollapsibleFormSection
        controller={controller}
        section={section}
        level={level}
        className={sectionClassName}
      >
        {content}
      </CollapsibleFormSection>
    );
  }
  return (
    <Card
      variant="plain"
      title={section.title}
      subtitle={section.description}
      headingLevel={level}
      className={cn(sectionRuleClass, sectionClassName)}
    >
      {content}
    </Card>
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
  className,
  children,
}: {
  controller: FormController;
  section: FormSection;
  level: 3 | 4;
  className?: string;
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
    <Card
      variant="plain"
      title={toggle}
      subtitle={section.description}
      headingLevel={level}
      className={cn(sectionRuleClass, className)}
    >
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleContent id={panelId} keepMounted>
          <div className="flex flex-col gap-4">{children}</div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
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
