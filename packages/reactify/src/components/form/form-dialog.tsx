import {
  useId,
  useMemo,
  useState,
  type ComponentPropsWithRef,
  type FormEvent,
  type ReactNode,
} from "react";
import { get, type FieldValues } from "react-hook-form";
import type { z } from "zod";

import { Button } from "../actions/button/button";
import type { FormSection } from "./form-sections";
import { hiddenPaths, isHiddenPath, resolveSections, sectionNamedEntries } from "./form-visibility";
import { FormBody } from "./form-body";
import type {
  FormActions,
  FormBuilderOwnProps,
  FormBuilderPart,
  FormBuilderSlotProps,
  FormButtonSlotProps,
} from "./form-builder";
import { LoadError, LoadingFields, useDefaultsLoader, type LoadState } from "./form-loading";
import { useFormController, type FormController } from "./use-form-controller";
import { Stepper, type StepperProps } from "../navigation/stepper/stepper";
import {
  Dialog,
  dialogParts,
  type DialogPart,
  type DialogProps,
  type DialogSize,
} from "../overlay/dialog/dialog";
import type { Responsive } from "../../lib/breakpoints";
import { mergeSlotProps, type ClassNames, type SlotProps } from "../../lib/customization";
import { warnOnce } from "../../lib/dev-warning";
import { useKitDefaults } from "../../lib/kit-defaults";
import { useKit } from "../../lib/kit-provider";
import { withOpenOnClick, type TriggerElement } from "../../lib/trigger";
import { useControllableState } from "../../lib/use-controllable-state";

export interface FormDialogStep {
  title: string;
  /** `id` das seções desta etapa, na ordem. */
  sectionIds: string[];
}

/**
 * Partes do `FormDialog`: as do `Dialog` (`classNames`, as `dialogParts`). As
 * do formulário de dentro vão em `formClassNames` (`formBuilderParts`).
 */
export const formDialogParts = dialogParts;

/**
 * As subpeças do kit que o `FormDialog` desenha, para o `slotProps`: as do
 * formulário de dentro (`FormBuilderSlotProps`) e as da caixa. Somam às do kit
 * e aos padrões (chaves `FormDialog` e `FormBuilder`); a instância vence.
 */
export interface FormDialogSlotProps extends FormBuilderSlotProps {
  /**
   * O `Dialog` da caixa: `size`, `mobile`, `fullscreen`, `closable`,
   * `persistent`, `breakpointsOf`, `className` e `classNames`. Vale por cima
   * das props de mesmo nome do `FormDialog`.
   */
  dialog: Pick<
    DialogProps,
    | "size"
    | "mobile"
    | "fullscreen"
    | "closable"
    | "persistent"
    | "breakpointsOf"
    | "className"
    | "classNames"
  >;
  /** O botão Cancelar do rodapé: `variant`, `color` e `className`. */
  cancelButton: FormButtonSlotProps;
  /** O `Stepper` das etapas (`steps`): `layout`, `label`, `className`, `classNames` e `slots`. */
  stepper: Pick<StepperProps, "layout" | "label" | "className" | "classNames" | "slots">;
}

// Sem `hide`: o FormDialog é aberto e fechado, como o `Dialog`.
export interface FormDialogOwnProps<S extends z.ZodObject> extends Omit<
  FormBuilderOwnProps<S>,
  "submitLabel" | "className" | "classNames" | "saveBar" | "actions" | "hide" | "slotProps"
> {
  /**
   * Props das subpeças do kit (`FormDialogSlotProps`): `dialog`, `stepper`,
   * `cancelButton`, `submitButton` (o Próximo e o envio do rodapé), `card`,
   * `repeatItemCard`, `saveErrorAlert` e `loadErrorAlert`. Aceita padrão pelo
   * `KitDefaults` (chave `FormDialog`).
   *
   * @example
   * <FormDialog title="Novo contato" submitLabel="Salvar" schema={schema} fields={fields} onSubmit={save}
   *   slotProps={{ dialog: { size: "md" } }} />
   */
  slotProps?: SlotProps<FormDialogSlotProps>;
  /**
   * De onde vêm os breakpoints do formulário (o `colSpan` dos campos),
   * repassado ao `Dialog`. Sem a prop, da tela: a partir de `md` (768px de
   * tela) o `colSpan` vale. `"container"` (opt-in) segue a largura da caixa,
   * que no tamanho `lg` (até 672px) nunca chega ao `md`.
   */
  breakpointsOf?: DialogProps["breakpointsOf"];
  /** Classes extras no popup do `Dialog` (repassadas a ele). */
  className?: string;
  /**
   * Classes por parte do `Dialog` (`dialogParts`), repassadas a ele. Somam às
   * da chave `FormDialog` e às da chave `Dialog` dos padrões.
   */
  classNames?: ClassNames<DialogPart>;
  /**
   * Classes por parte do formulário de dentro (`formBuilderParts`: `section`,
   * `error`, `repeatItem`...). Somam às da chave `FormBuilder` dos padrões.
   */
  formClassNames?: ClassNames<FormBuilderPart>;
  /** Diálogo aberto (controlado). Sem ele, o diálogo guarda o próprio estado. */
  open?: boolean;
  /** Começa aberto (não controlado). Padrão `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (gatilho, Cancelar, Esc, envio bem-sucedido). */
  onOpenChange?: (open: boolean) => void;
  /** Chamado quando a animação de abrir ou de fechar termina (o `onOpenChangeComplete` do `Dialog`). */
  onOpenChangeComplete?: (open: boolean) => void;
  /**
   * Elemento que abre o diálogo (um `Button`): o `onClick` dele é preservado e
   * o foco volta a ele ao fechar. Sem `open`, `defaultOpen` nem `trigger`, o
   * diálogo nunca abre.
   */
  trigger?: TriggerElement;
  /** Título; é o nome acessível do diálogo. */
  title: ReactNode;
  /** Frase de apoio sob o título. */
  description?: ReactNode;
  /**
   * Largura máxima a partir de `sm`; aceita valor por breakpoint
   * (`formDialogResponsiveProps`, ver `Dialog`). Padrão `"lg"`.
   */
  size?: Responsive<DialogSize>;
  /** Tela cheia em qualquer tamanho ou só no celular (ver `Dialog`). */
  fullscreen?: DialogProps["fullscreen"];
  /** Forma no celular: bottom sheet ou caixa (ver `Dialog`). */
  mobile?: DialogProps["mobile"];
  /**
   * Ações extras no rodapé, antes do Cancelar (um "Excluir" destrutivo, por
   * exemplo). Não enviam o formulário. Em função, recebe `{ submitting }`
   * para desabilitar a ação enquanto o envio corre, como o Cancelar.
   */
  actions?: FormActions;
  /** Verbo do envio ("Cadastrar produto"); o diálogo fecha quando o `onSubmit` resolve. */
  submitLabel: string;
  /**
   * Wizard: cada etapa agrupa seções. "Próximo" (ou Enter num campo) valida só
   * os campos visíveis da etapa e avança; o `onSubmit` só roda na última. As
   * etapas citam as seções por `id`: pedem `sections` (não o atalho `fields`).
   */
  steps?: FormDialogStep[];
  /**
   * Com alteração não salva, fechar sem o Cancelar (Esc, clique fora, X,
   * arrastar o sheet) pergunta "Descartar alterações?". Padrão `true`;
   * `false` fecha sem perguntar.
   */
  confirmOnClose?: boolean;
}

/**
 * As props do `FormDialog`: as próprias e as nativas da `div` do diálogo
 * (`ref`, `data-*`, `aria-*`, eventos), que chegam à caixa.
 */
export interface FormDialogProps<S extends z.ZodObject>
  extends
    FormDialogOwnProps<S>,
    Omit<
      ComponentPropsWithRef<"div">,
      keyof FormDialogOwnProps<z.ZodObject> | "children" | "role" | "defaultValue" | "onSubmit"
    > {}

/** Seções de cada etapa; id desconhecido falha explícito. */
function resolveSteps<V extends z.ZodObject>(
  sections: FormSection<z.infer<V>>[],
  steps: FormDialogStep[] | undefined,
): FormSection<z.infer<V>>[][] {
  if (!steps) return [sections];
  return steps.map((step) =>
    step.sectionIds.map((sectionId) => {
      const section = sections.find((candidate) => candidate.id === sectionId);
      if (!section)
        throw new Error(
          `FormDialog: a etapa "${step.title}" cita a seção "${sectionId}", que não existe.`,
        );
      return section;
    }),
  );
}

/** As props do FormDialog que aceitam valor por breakpoint. */
export const formDialogResponsiveProps = ["size"] as const;

/**
 * O que a etapa valida ao avançar: `names` são os campos visíveis e as seções
 * repetíveis (o array inteiro); `paths`, os caminhos de campo na ordem da
 * tela (os de cada item da repetível, item a item), onde o foco procura o
 * primeiro erro.
 */
function stepTargets(sections: FormSection[], values: FieldValues) {
  // O escondido por `show` (do campo, da repetível ou da seção) não conta.
  const hidden = hiddenPaths(sections, values);
  const entries = sectionNamedEntries(sections).filter(
    (entry) => !isHiddenPath(hidden, entry.name),
  );
  const paths = entries.flatMap((entry) => {
    if (entry.type !== "repeat") return [entry.name];
    const items: unknown = get(values, entry.name);
    const count = Array.isArray(items) ? items.length : 0;
    return Array.from({ length: count }, (_, index) =>
      entry.fields.map((field) => `${entry.name}.${index}.${field.name}`),
    ).flat();
  });
  return { names: entries.map((entry) => entry.name), paths };
}

/**
 * Formulário num `Dialog`: abre com valores iniciais (inclusive
 * assíncronos, `loadDefaults`), envia, trata etapas e protege contra perder
 * alterações.
 *
 * Fechar com alteração pendente sem o Cancelar (Esc, clique fora, X, arrastar
 * o bottom-sheet) pede "Descartar alterações?" (`confirmOnClose` do `Dialog`,
 * lido do `isDirty`). O Cancelar e o envio bem-sucedido fecham sem perguntar.
 * Enquanto envia, nada fecha (`loading` do `Dialog`): o X e o Cancelar ficam desabilitados,
 * e Esc, clique fora e o gesto pulsam. O estado do formulário vive acima do
 * diálogo, então nada se perde se ele trocar de forma.
 *
 * `className` e `classNames` vão ao `Dialog` (as partes são as
 * `dialogParts`); os padrões da chave `Dialog` valem aqui também, e a chave
 * `FormDialog` (com o `confirmOnClose`) soma a eles. O `size` tem padrão
 * `"lg"` e vem da chave `FormDialog`; o `Dialog.size` dos padrões não o
 * altera. O estado aberto é controlado (`open`) ou não (`defaultOpen`), e o
 * `trigger` abre o diálogo; `formClassNames` e a chave `FormBuilder` dos
 * padrões (inclusive o `validateOn`) valem no formulário de dentro.
 *
 * @example
 * <FormDialog
 *   trigger={<Button>Novo contato</Button>}
 *   title="Novo contato"
 *   submitLabel="Salvar contato"
 *   schema={schema}
 *   fields={fields}
 *   onSubmit={save}
 * />
 */
export function FormDialog<S extends z.ZodObject>(allProps: FormDialogProps<S>) {
  const props = useKitDefaults("FormDialog", allProps, { size: "lg" });
  const {
    open: givenOpen,
    defaultOpen,
    onOpenChange,
    onOpenChangeComplete,
    trigger,
    title,
    description,
    size = "lg",
    actions,
    submitLabel,
    loadDefaults,
    steps,
    schema,
    sections: givenSections,
    fields,
    headingLevel,
    defaultValues,
    onSubmit,
    onSubmitError,
    formRef,
    onDirtyChange,
    id,
    confirmOnClose = true,
    disabled = false,
    readonly = false,
    validateOn: givenValidateOn,
    formClassNames,
    ...slotSource
  } = props;
  const { rest, dialogProps, stepperProps, validateOn, formParts, formSlotProps, buttons } =
    useFormDialogSlots({ ...slotSource, size, validateOn: givenValidateOn, formClassNames });
  const [open, setOpen] = useDialogOpen({
    open: givenOpen,
    defaultOpen,
    onOpenChange,
    hasTrigger: Boolean(trigger),
  });
  assertStepSections(steps, givenSections);
  // O atalho `fields` vira uma seção sem título, criada uma vez.
  const sections = useMemo(
    () => resolveSections("FormDialog", givenSections, fields),
    [givenSections, fields],
  );
  const generatedId = useId();
  const formId = id ?? generatedId;
  const controller = useFormController({
    schema,
    sections,
    defaultValues,
    onSubmit,
    onSubmitted: () => setOpen(false),
    onSubmitError,
    onDirtyChange,
    formRef,
    component: "FormDialog",
    validateOn,
    // O `submit()` do handle envia como o botão da última etapa: recusa o que
    // ele recusa (caixa fechada, etapa anterior, carregando, desabilitado, só
    // leitura) e, se deu certo, fecha a caixa pelo `onSubmitted`.
    submitAction: () => (canSend() ? submit() : Promise.resolve(false)),
  });
  const { form } = controller;
  // Ler `isDirty` no render assina o formulário a ele (o proxy do
  // react-hook-form só calcula o que foi lido); o `confirmOnClose` o lê ao fechar.
  const { isDirty: _subscribeDirty, isSubmitting } = form.formState;

  const pages = resolveSteps<S>(sections, steps);
  const [stepIndex, setStepIndex] = useState(0);
  const [session, setSession] = useState(0);
  const [wasOpen, setWasOpen] = useState(false);

  // Ao abrir, começa uma sessão nova: primeira etapa, a base do
  // `defaultValues` e, se houver, a carga.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setSession((current) => current + 1);
      setStepIndex(0);
    }
  }
  const { state: load, retry } = useDefaultsLoader({
    session,
    controller,
    defaultValues,
    loadDefaults,
  });

  const isLast = stepIndex === pages.length - 1;

  const { goNext, submit } = stepActions({ pages, stepIndex, setStepIndex, controller });
  // Só a última etapa, com a caixa aberta, envia; desabilitado ou só leitura,
  // não há o que enviar.
  const canSend = () => open && isLast && load === "ready" && !disabled && !readonly;

  // "Próximo" e o envio são os dois `type="submit"` do form: clicar neles ou
  // dar Enter num campo cai aqui. Na etapa intermediária, valida a etapa e
  // avança (nada vai ao `onSubmit`); na última, envia.
  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isLast) void goNext();
    else if (canSend()) void submit();
  };

  const footer = (
    <FormDialogFooter
      formId={formId}
      buttons={buttons}
      submitLabel={submitLabel}
      isLast={isLast}
      canGoBack={stepIndex > 0}
      submitting={isSubmitting}
      ready={load === "ready"}
      disabled={disabled}
      readonly={readonly}
      actions={actions}
      onCancel={() => setOpen(false)}
      onBack={() => setStepIndex(stepIndex - 1)}
    />
  );

  return (
    <>
      {trigger && withOpenOnClick(trigger, () => setOpen(true), open)}
      <Dialog
        {...rest}
        {...dialogProps}
        open={open}
        onOpenChange={setOpen}
        onOpenChangeComplete={onOpenChangeComplete}
        // Lido na hora de fechar: só pergunta com alteração pendente.
        confirmOnClose={confirmOnClose && (() => form.formState.isDirty)}
        // Enviando, nada fecha nem pergunta: o X desabilita e o resto pulsa.
        loading={isSubmitting}
        title={title}
        description={description}
        actions={footer}
      >
        <FormDialogContent
          controller={controller}
          steps={steps}
          stepIndex={stepIndex}
          stepperProps={stepperProps}
          load={load}
          onRetry={retry}
          sections={pages[stepIndex] as unknown as FormSection[]}
          formId={formId}
          onSubmit={handleFormSubmit}
          disabled={disabled}
          readonly={readonly}
          headingLevel={headingLevel}
          classNames={formParts}
          slotProps={formSlotProps}
        />
      </Dialog>
    </>
  );
}

interface FormDialogContentProps {
  controller: FormController;
  steps?: FormDialogStep[];
  stepIndex: number;
  stepperProps?: Partial<StepperProps>;
  load: LoadState;
  onRetry: () => void;
  sections: FormSection[];
  formId: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  disabled: boolean;
  readonly: boolean;
  headingLevel?: 2 | 3;
  classNames?: ClassNames<FormBuilderPart>;
  slotProps?: SlotProps<FormBuilderSlotProps>;
}

/** O corpo do diálogo: as etapas, o esqueleto, o erro da carga ou o formulário. */
function FormDialogContent({
  controller,
  steps,
  stepIndex,
  stepperProps,
  load,
  onRetry,
  sections,
  formId,
  onSubmit,
  disabled,
  readonly,
  headingLevel,
  classNames,
  slotProps,
}: FormDialogContentProps) {
  return (
    <div className="flex flex-col gap-6">
      {steps && (
        // Dentro do diálogo o espaço é curto: as etapas vão lado a lado.
        <Stepper
          {...stepperProps}
          steps={steps.map((step, index) => ({ id: String(index), title: step.title }))}
          value={String(stepIndex)}
          // As etapas avançam pela validação do diálogo: o `clickable`
          // dos padrões não vale aqui.
          clickable={false}
        />
      )}
      {load === "loading" && <LoadingFields className={classNames?.loading} />}
      {load === "error" && <LoadError onRetry={onRetry} alertProps={slotProps?.loadErrorAlert} />}
      {load === "ready" && (
        <FormBody
          controller={controller}
          sections={sections}
          id={formId}
          onSubmit={onSubmit}
          disabled={disabled}
          readonly={readonly}
          headingLevel={headingLevel}
          classNames={classNames}
          slotProps={slotProps}
        />
      )}
    </div>
  );
}

type DialogLook = Pick<
  DialogProps,
  "fullscreen" | "mobile" | "className" | "classNames" | "breakpointsOf"
>;

/**
 * As subpeças do `FormDialog` já mescladas: a caixa (`slotProps.dialog` sobre
 * as props de mesmo nome), o `Stepper` (`compact` por padrão), os botões do
 * rodapé e o que vai ao formulário de dentro (com os padrões da chave
 * `FormBuilder`). O resto das props são as nativas, que vão à caixa.
 */
function useFormDialogSlots<R extends DialogLook & { slotProps?: SlotProps<FormDialogSlotProps> }>({
  fullscreen,
  mobile,
  className,
  classNames,
  breakpointsOf,
  slotProps,
  size,
  validateOn: givenValidateOn,
  formClassNames,
  ...rest
}: R & {
  size: Responsive<DialogSize>;
  validateOn: FormDialogProps<z.ZodObject>["validateOn"];
  formClassNames: ClassNames<FormBuilderPart> | undefined;
}) {
  const inner = useInnerFormDefaults(givenValidateOn, formClassNames, {
    card: slotProps?.card,
    repeatItemCard: slotProps?.repeatItemCard,
    saveErrorAlert: slotProps?.saveErrorAlert,
    loadErrorAlert: slotProps?.loadErrorAlert,
  });
  return {
    rest,
    // Lidos pelo `Dialog`: o que o `FormDialog` passa e, por cima, o `slotProps.dialog`.
    dialogProps: mergeSlotProps<DialogProps>(
      { size, fullscreen, mobile, className, classNames, breakpointsOf },
      slotProps?.dialog,
    ),
    stepperProps: mergeSlotProps<StepperProps>({ layout: "compact" }, slotProps?.stepper),
    validateOn: inner.validateOn,
    formParts: inner.classNames,
    formSlotProps: inner.slotProps,
    buttons: { submit: slotProps?.submitButton, cancel: slotProps?.cancelButton },
  };
}

/** `steps` cita seções por `id`: sem `sections` (só o atalho `fields`), falha explícito. */
function assertStepSections(steps: unknown, sections: unknown) {
  if (steps && !sections) {
    throw new Error(
      "FormDialog: `steps` cita as seções por `id` e pede `sections`; o atalho `fields` não tem seção para citar.",
    );
  }
}

/** Avançar de etapa (validando a atual) e enviar, com o foco no primeiro erro. */
function stepActions({
  pages: givenPages,
  stepIndex,
  setStepIndex,
  controller,
}: {
  pages: readonly (readonly unknown[])[];
  stepIndex: number;
  setStepIndex: (index: number) => void;
  controller: FormController;
}) {
  const { form } = controller;
  const pages = givenPages as FormSection[][];
  const goNext = async () => {
    const { names, paths } = stepTargets(pages[stepIndex] as FormSection[], form.getValues());
    if (await form.trigger(names)) return setStepIndex(stepIndex + 1);
    // Como no envio: treme e abre a seção recolhida com erro; só então o
    // foco vai ao primeiro campo com erro, na ordem da tela.
    controller.revealInvalid();
    const first = paths.find((path) => form.getFieldState(path).invalid);
    if (first) form.setFocus(first);
  };

  const submit = async () => {
    const sent = await controller.submit();
    if (pages.length === 1) return sent;
    // Erro do servidor em campo de outra etapa: leva a pessoa até ele.
    const withError = pages.findIndex((page) =>
      sectionNamedEntries(page).some((entry) => form.getFieldState(entry.name).invalid),
    );
    if (withError !== -1 && withError !== stepIndex) setStepIndex(withError);
    return sent;
  };
  return { goNext, submit };
}

/**
 * Estado aberto do diálogo (controlado ou não) e o aviso de dev quando nada
 * pode abri-lo.
 */
function useDialogOpen({
  open,
  defaultOpen,
  onOpenChange,
  hasTrigger,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  hasTrigger: boolean;
}) {
  if (open === undefined && defaultOpen === undefined && !hasTrigger) {
    warnOnce(
      "FormDialog: sem `open`, `defaultOpen` nem `trigger`, o diálogo nunca abre. Passe `trigger={<Button>...</Button>}` (ou `open` com `onOpenChange`).",
    );
  }
  return useControllableState({
    value: open,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
    name: "FormDialog.open",
  });
}

/**
 * O formulário de dentro lê a chave `FormBuilder` como o `FormBuilder`: a
 * chave `FormDialog` vence no `validateOn`, e as classes dos dois somam.
 */
function useInnerFormDefaults(
  validateOn: FormDialogProps<z.ZodObject>["validateOn"],
  formClassNames: ClassNames<FormBuilderPart> | undefined,
  slotProps: SlotProps<FormBuilderSlotProps>,
) {
  return useKitDefaults("FormBuilder", { validateOn, classNames: formClassNames, slotProps });
}

interface FormDialogFooterProps {
  formId: string;
  /** O `slotProps.submitButton` e `cancelButton`. */
  buttons: { submit?: Partial<FormButtonSlotProps>; cancel?: Partial<FormButtonSlotProps> };
  submitLabel: string;
  isLast: boolean;
  canGoBack: boolean;
  submitting: boolean;
  /** Valores iniciais prontos; antes disso, nada avança nem envia. */
  ready: boolean;
  /** Formulário desabilitado: o envio da última etapa fica desabilitado. */
  disabled: boolean;
  /** Formulário só leitura: a última etapa não tem botão de envio. */
  readonly: boolean;
  /** Ações extras do app, antes do Cancelar. */
  actions?: FormDialogProps<z.ZodObject>["actions"];
  onCancel: () => void;
  onBack: () => void;
}

/** Cancelar, Voltar e o principal (Próximo ou o envio, na última etapa). */
function FormDialogFooter({
  formId,
  buttons,
  submitLabel,
  isLast,
  canGoBack,
  submitting,
  ready,
  disabled,
  readonly,
  actions,
  onCancel,
  onBack,
}: FormDialogFooterProps) {
  const { messages } = useKit();
  const submitProps = mergeSlotProps<FormButtonSlotProps>(
    { variant: "flat", color: "primary" },
    buttons.submit,
  );
  return (
    <>
      {typeof actions === "function" ? actions({ submitting }) : actions}
      <Button
        {...mergeSlotProps<FormButtonSlotProps>(
          { variant: "outlined", color: "neutral" },
          buttons.cancel,
        )}
        disabled={submitting}
        onClick={onCancel}
      >
        {messages.cancel}
      </Button>
      {canGoBack && (
        <Button variant="outlined" color="neutral" onClick={onBack}>
          {messages.back}
        </Button>
      )}
      {isLast ? (
        !readonly && (
          <Button
            {...submitProps}
            type="submit"
            form={formId}
            loading={submitting}
            disabled={!ready || disabled}
          >
            {submitLabel}
          </Button>
        )
      ) : (
        // Submit também: Enter em qualquer campo da etapa avança (o form decide).
        <Button {...submitProps} type="submit" form={formId} disabled={!ready}>
          {messages.next}
        </Button>
      )}
    </>
  );
}
