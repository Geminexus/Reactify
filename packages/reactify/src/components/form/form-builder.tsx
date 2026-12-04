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
import { FormProvider, useWatch, type FieldValues } from "react-hook-form";
import type { DefaultValues } from "react-hook-form";
import type { z } from "zod";

import { Button, SUCCESS_VISIBLE_MS } from "../actions/button/button";
import { Alert } from "../feedback/alert/alert";
import { SaveBar, useSaveBarPlacement, type SaveBarProps } from "../feedback/save-bar/save-bar";
import { FormStateContext } from "./form-field-cell";
import type { FormEntry, FormSection } from "./form-sections";
import { dependsOnValues, resolveSections } from "./form-visibility";
import { FormSectionView } from "./form-grid";
import {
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

/**
 * Partes do `FormBuilder`: `section` (cada seção, inclusive as de dentro e as
 * recolhíveis), `error` (o aviso do erro geral no topo), `actions` (a linha
 * do botão de enviar) e `submit` (o botão); na seção repetível, `repeatItem`
 * (o cartão de cada item), `repeatItemTitle` (o título dele) e `repeatAdd` (o
 * botão de adicionar). A raiz (o `<form>`) é o `className`; os campos se
 * customizam pela config (`className` e `classNames` de cada campo).
 */
export const formBuilderParts = [
  "section",
  "error",
  "actions",
  "submit",
  "repeatItem",
  "repeatItemTitle",
  "repeatAdd",
] as const;
export type FormBuilderPart = (typeof formBuilderParts)[number];

export type { FormBuilderHandle, ValidateOn };
// As seções do `FormBuilder` sobre o `useForm` do app, no mesmo subcaminho.
export { FormSections, type FormSectionsProps } from "./form-sections-view";

/**
 * Ações extras na linha do enviar (`FormBuilder`) ou no rodapé (`FormDialog`):
 * um `ReactNode` ou uma função que recebe `{ submitting }`, para desabilitar a
 * ação enquanto o envio corre.
 */
export type FormActions = ReactNode | ((state: { submitting: boolean }) => ReactNode);

export interface FormBuilderProps<S extends z.ZodObject> {
  /** Validação inteira: o schema Zod do contrato (gerado a partir da API, quando existe). */
  schema: S;
  /**
   * Seções e campos do formulário, na ordem da tela: cada campo diz o `name`
   * (chave do schema), o tipo e o `colSpan` na grade de 12 colunas. Entre os
   * campos cabe conteúdo (`type: "content"`, como o total do pedido). Para
   * uma seção só, sem título, use `fields`.
   */
  sections?: FormSection<z.infer<S>>[];
  /**
   * Atalho de uma seção sem título: os campos (e conteúdo) direto, sem
   * `sections`. Com as duas, vale `sections` e o kit avisa em dev.
   */
  fields?: FormEntry<z.infer<S>>[];
  /**
   * Ações na linha do enviar, antes dele (Cancelar, Excluir). Use o `Button`
   * do kit: ele é `type="button"` e não envia o formulário. Em função, recebe
   * `{ submitting }` para desabilitar a ação enquanto o envio corre.
   */
  actions?: FormActions;
  /**
   * Nível do título das seções: `3` (padrão) ou `2`, quando o formulário é o
   * conteúdo principal da página. As seções de dentro ficam um nível abaixo.
   */
  headingLevel?: 2 | 3;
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
   * `resetValidation`, `setValues`, `getValues`, `setErrors`, `isDirty` e
   * `submit` (o envio do botão, que devolve se deu certo).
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
   * `onSubmit`) e Descartar volta ao que estava salvo. Todo envio que dá certo
   * (com ou sem `saveBar`) faz dos valores enviados a nova base, e o
   * `onDirtyChange(false)` chega. `true` usa a posição padrão; o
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
 * Seções se aninham (`sections`), podem ser recolhíveis (`defaultOpen: false`
 * começa fechada) e condicionais (`show`); uma entrada `type: "repeat"` é a
 * seção repetível e `type: "content"` desenha conteúdo com os valores atuais
 * (o total do pedido). Para uma seção só, `fields` dispensa `sections`. A
 * célula de cada campo só redesenha quando o campo dela muda; os valores do
 * formulário inteiro só são acompanhados quando há `show` ou conteúdo.
 * Qualquer campo aceita `component`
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
    sections: givenSections,
    fields,
    actions,
    headingLevel = 3,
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
  // Uma lista só para tudo (controller, grade, valores iniciais): o atalho
  // `fields` vira uma seção sem título, criada uma vez.
  const sections = useMemo(
    () => resolveSections("FormBuilder", givenSections, fields),
    [givenSections, fields],
  );
  // Conta os envios que deram certo; zero = sem sucesso à vista. Um envio
  // novo zera a conta, e o sucesso dele reinicia o tempo.
  const [successCount, setSuccessCount] = useState(0);
  const formElementRef = useRef<HTMLFormElement>(null);
  // Os valores crus (como estão nos campos, antes do schema transformar) do
  // último envio em andamento, para virarem a base se ele der certo: a base
  // parseada (`.trim()`, coerção) nunca bateria com a tela.
  const sentRef = useRef<FieldValues | null>(null);
  const controller = useFormController({
    schema,
    sections,
    defaultValues,
    onSubmit: async (values) => {
      sentRef.current = controller.form.getValues();
      await onSubmit(values);
    },
    onSubmitted: () => {
      setSuccessCount((count) => count + 1);
      // O salvo vira a nova base, com ou sem `saveBar`: `isDirty`,
      // `onDirtyChange` e Descartar passam a olhar para ele. Os valores na
      // tela ficam (a pessoa pode ter editado no meio do envio).
      if (sentRef.current) {
        const { form } = controller;
        form.reset({ ...form.formState.defaultValues, ...sentRef.current }, { keepValues: true });
      }
    },
    onSubmitError,
    onDirtyChange,
    formRef,
    validateOn,
    // O `submit()` do handle passa pelo mesmo envio do botão (abaixo).
    submitAction: () => send(),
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
        onDiscard={() => controller.form.reset()}
      />
    ) : null;

  // O sucesso fica à vista por um instante e o botão volta ao normal.
  useEffect(() => {
    if (successCount === 0) return;
    const timer = setTimeout(() => setSuccessCount(0), SUCCESS_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [successCount]);

  // O envio do botão, do Enter, do `requestSubmit` e do `submit()` do handle.
  // Um envio novo apaga o sucesso anterior: se ele falhar, o "Salvo" não
  // volta nem é anunciado de novo.
  const send = (event?: FormEvent<HTMLFormElement>): Promise<boolean> => {
    // Desabilitado, só leitura ou carregando os valores: o envio é ignorado.
    if (disabled || readonly || load.state !== "ready") {
      event?.preventDefault();
      return Promise.resolve(false);
    }
    setSuccessCount(0);
    return controller.submit(event);
  };

  if (load.state === "loading") return <LoadingFields />;
  if (load.state === "error") return <LoadError onRetry={load.retry} />;
  return (
    <FormBody
      controller={controller}
      sections={sections}
      id={id}
      formElementRef={formElementRef}
      onSubmit={(event) => void send(event)}
      className={className}
      classNames={classNames}
      disabled={disabled}
      readonly={readonly}
      headingLevel={headingLevel}
      before={saveBarPlacement === "top" ? bar : null}
    >
      {((submitLabel && !readonly) || actions) && (
        <div className={cn("flex flex-wrap justify-end gap-2", classNames?.actions)}>
          {typeof actions === "function" ? actions({ submitting }) : actions}
          {submitLabel && !readonly && (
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
          )}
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
  /** Nível do título das seções (ver `FormBuilderProps.headingLevel`). */
  headingLevel?: 2 | 3;
}

/**
 * O `<form>` em si: erro geral no topo, seções em grade de 12 colunas. Os
 * valores de todo o formulário só são acompanhados (e o corpo só redesenha a
 * cada tecla) quando alguma entrada tem `show` ou é conteúdo. Uso interno do kit.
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
  const repeatClassNames = {
    item: classNames?.repeatItem,
    title: classNames?.repeatItemTitle,
    add: classNames?.repeatAdd,
  };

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
              level={headingLevel}
              sectionClassName={classNames?.section}
              repeatClassNames={repeatClassNames}
            />
          ))}
          {children}
        </form>
      </FormStateContext.Provider>
    </FormProvider>
  );
}
