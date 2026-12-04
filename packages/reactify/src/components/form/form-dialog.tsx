import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { get, type DefaultValues, type FieldValues } from "react-hook-form";
import type { z } from "zod";

import { Button } from "../actions/button/button";
import { Alert } from "../feedback/alert/alert";
import { Skeleton } from "../feedback/skeleton/skeleton";
import { sectionEntries, type FormSection } from "./form-sections";
import { FormBody, type FormBuilderProps } from "./form-builder";
import { isFieldVisible, useFormController } from "./use-form-controller";
import { formBase } from "../../lib/form-base";
import { Stepper } from "../navigation/stepper/stepper";
import { Dialog, type DialogPart } from "../overlay/dialog/dialog";
import type { ClassNames } from "../../lib/customization";
import { useKitDefaults } from "../../lib/kit-defaults";
import { useKit } from "../../lib/kit-provider";

export interface FormDialogStep {
  title: string;
  /** `id` das seções desta etapa, na ordem. */
  sectionIds: string[];
}

export interface FormDialogProps<S extends z.ZodObject> extends Omit<
  FormBuilderProps<S>,
  "submitLabel" | "className" | "classNames"
> {
  /** Classes extras no popup do `Dialog` (repassadas a ele). */
  className?: string;
  /**
   * Classes por parte do `Dialog` (`dialogParts`), repassadas a ele. O
   * Somam às da chave `FormDialog` e às da chave `Dialog` dos padrões.
   */
  classNames?: ClassNames<DialogPart>;
  /** Diálogo aberto (controlado). */
  open: boolean;
  /** Pedido de abrir ou fechar (Cancelar, Esc, envio bem-sucedido). */
  onOpenChange: (open: boolean) => void;
  /** Título; é o nome acessível do diálogo. */
  title: string;
  /** Frase de apoio sob o título. */
  description?: string;
  /** Verbo do envio ("Cadastrar produto"); o diálogo fecha quando o `onSubmit` resolve. */
  submitLabel: string;
  /** Valores iniciais buscados ao abrir (edição); enquanto carrega, mostra o esqueleto. */
  loadDefaults?: () => Promise<DefaultValues<z.infer<S>>>;
  /**
   * Wizard: cada etapa agrupa seções. "Próximo" (ou Enter num campo) valida só
   * os campos visíveis da etapa e avança; o `onSubmit` só roda na última.
   */
  steps?: FormDialogStep[];
  /**
   * Com alteração não salva, fechar sem o Cancelar (Esc, clique fora, X,
   * arrastar o sheet) pergunta "Descartar alterações?". Padrão `true`;
   * `false` fecha sem perguntar.
   */
  confirmOnClose?: boolean;
}

type LoadState = "loading" | "ready" | "error";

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

/**
 * O que a etapa valida ao avançar: `names` são os campos visíveis e as seções
 * repetíveis (o array inteiro); `paths`, os caminhos de campo na ordem da
 * tela (os de cada item da repetível, item a item), onde o foco procura o
 * primeiro erro.
 */
function stepTargets(sections: FormSection[], values: FieldValues) {
  const entries = sectionEntries(sections).filter(
    (entry) => entry.type === "repeat" || isFieldVisible(entry, values),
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
 * Enquanto envia, nada fecha (`busy`): o X e o Cancelar ficam desabilitados,
 * e Esc, clique fora e o gesto pulsam. O estado do formulário vive acima do
 * diálogo, então nada se perde se ele trocar de forma.
 *
 * `className` e `classNames` vão ao `Dialog` (as partes são as
 * `dialogParts`); os padrões da chave `Dialog` valem aqui também, e a chave
 * `FormDialog` (com o `confirmOnClose`) soma a eles. O `FormDialog` fixa
 * `size="lg"` no `Dialog`: o `Dialog.size` dos padrões não o altera.
 */
export function FormDialog<S extends z.ZodObject>(allProps: FormDialogProps<S>) {
  const {
    open,
    onOpenChange,
    title,
    description,
    submitLabel,
    loadDefaults,
    steps,
    schema,
    sections,
    defaultValues,
    onSubmit,
    onSubmitError,
    formRef,
    onDirtyChange,
    id,
    confirmOnClose = true,
    className,
    classNames,
    disabled = false,
    readonly = false,
  } = useKitDefaults("FormDialog", allProps);
  const generatedId = useId();
  const formId = id ?? generatedId;
  const controller = useFormController({
    schema,
    sections,
    defaultValues,
    onSubmit,
    onSubmitted: () => onOpenChange(false),
    onSubmitError,
    onDirtyChange,
    formRef,
    component: "FormDialog",
  });
  const { form } = controller;
  // Ler `isDirty` no render assina o formulário a ele (o proxy do
  // react-hook-form só calcula o que foi lido); o `confirmOnClose` o lê ao fechar.
  const { isDirty: _subscribeDirty, isSubmitting } = form.formState;

  const pages = resolveSteps<S>(sections, steps);
  const [stepIndex, setStepIndex] = useState(0);
  const [load, setLoad] = useState<LoadState>("ready");
  const [session, setSession] = useState(0);
  const [wasOpen, setWasOpen] = useState(false);

  // Ao abrir, começa uma sessão nova: primeira etapa e, se houver, a carga.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setSession((current) => current + 1);
      setStepIndex(0);
      setLoad(loadDefaults ? "loading" : "ready");
    }
  }

  // A carga lê a config mais recente sem reabrir a sessão a cada render.
  const latest = useRef({ defaultValues, loadDefaults, sections });
  useEffect(() => {
    latest.current = { defaultValues, loadDefaults, sections };
  });

  useEffect(() => {
    if (session === 0) return;
    const { defaultValues: initial, loadDefaults: loader } = latest.current;
    // Os itens vazios das seções repetíveis entram como valor inicial.
    const config = latest.current.sections as FormSection[];
    form.reset(formBase(config, initial));
    if (!loader) return;
    let current = true;
    loader().then(
      (loaded) => {
        if (!current) return;
        // `reset` com o carregado: valor que veio do servidor não conta como alteração.
        form.reset(formBase(config, { ...initial, ...loaded }));
        setLoad("ready");
      },
      () => current && setLoad("error"),
    );
    return () => {
      current = false;
    };
  }, [session, form]);

  const isLast = stepIndex === pages.length - 1;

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
    await controller.submit();
    if (pages.length === 1) return;
    // Erro do servidor em campo de outra etapa: leva a pessoa até ele.
    const withError = pages.findIndex((page) =>
      sectionEntries(page as FormSection[]).some((entry) => form.getFieldState(entry.name).invalid),
    );
    if (withError !== -1 && withError !== stepIndex) setStepIndex(withError);
  };

  // "Próximo" e o envio são os dois `type="submit"` do form: clicar neles ou
  // dar Enter num campo cai aqui. Na etapa intermediária, valida a etapa e
  // avança (nada vai ao `onSubmit`); na última, envia.
  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    // Desabilitado ou só leitura: não há o que enviar (avançar de etapa segue livre).
    if (isLast && (disabled || readonly)) return;
    void (isLast ? submit() : goNext());
  };

  const footer = (
    <FormDialogFooter
      formId={formId}
      submitLabel={submitLabel}
      isLast={isLast}
      canGoBack={stepIndex > 0}
      submitting={isSubmitting}
      ready={load === "ready"}
      disabled={disabled}
      readonly={readonly}
      onCancel={() => onOpenChange(false)}
      onBack={() => setStepIndex(stepIndex - 1)}
    />
  );

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      // Lido na hora de fechar: só pergunta com alteração pendente.
      confirmOnClose={confirmOnClose && (() => form.formState.isDirty)}
      // Enviando, nada fecha nem pergunta: o X desabilita e o resto pulsa.
      busy={isSubmitting}
      title={title}
      description={description}
      size="lg"
      actions={footer}
      className={className}
      classNames={classNames}
    >
      <div className="flex flex-col gap-6">
        {steps && (
          // Dentro do diálogo o espaço é curto: as etapas vão lado a lado.
          <Stepper
            layout="compact"
            steps={steps.map((step, index) => ({ id: String(index), title: step.title }))}
            current={String(stepIndex)}
          />
        )}
        {load === "loading" && <LoadingFields />}
        {load === "error" && (
          <LoadError
            onRetry={() => {
              setLoad("loading");
              setSession((current) => current + 1);
            }}
          />
        )}
        {load === "ready" && (
          <FormBody
            controller={controller}
            sections={pages[stepIndex]}
            id={formId}
            onSubmit={handleFormSubmit}
            disabled={disabled}
            readonly={readonly}
          />
        )}
      </div>
    </Dialog>
  );
}

interface FormDialogFooterProps {
  formId: string;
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
  onCancel: () => void;
  onBack: () => void;
}

/** Cancelar, Voltar e o principal (Próximo ou o envio, na última etapa). */
function FormDialogFooter({
  formId,
  submitLabel,
  isLast,
  canGoBack,
  submitting,
  ready,
  disabled,
  readonly,
  onCancel,
  onBack,
}: FormDialogFooterProps) {
  const { messages } = useKit();
  return (
    <>
      <Button variant="outlined" color="neutral" disabled={submitting} onClick={onCancel}>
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
            type="submit"
            form={formId}
            variant="flat"
            color="primary"
            loading={submitting}
            disabled={!ready || disabled}
          >
            {submitLabel}
          </Button>
        )
      ) : (
        // Submit também: Enter em qualquer campo da etapa avança (o form decide).
        <Button type="submit" form={formId} variant="flat" color="primary" disabled={!ready}>
          {messages.next}
        </Button>
      )}
    </>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  const { messages } = useKit();
  return (
    <Alert tone="danger" title={messages.formLoadErrorTitle}>
      <div className="flex flex-col items-start gap-2">
        <span>{messages.formLoadErrorDescription}</span>
        <Button variant="outlined" color="neutral" onClick={onRetry}>
          {messages.retry}
        </Button>
      </div>
    </Alert>
  );
}

/** Esqueleto no formato de rótulo + campo; o `role="status"` anuncia a carga. */
function LoadingFields() {
  const { messages } = useKit();
  return (
    <div role="status" aria-label={messages.loadingData} className="flex flex-col gap-5">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-11 w-full md:h-9" />
        </div>
      ))}
    </div>
  );
}
