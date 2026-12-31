import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type Ref,
} from "react";
import { flushSync } from "react-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useForm,
  type DeepPartial,
  type DefaultValues,
  type FieldValues,
  type UseFormReturn,
} from "react-hook-form";
import type { z } from "zod";

import type { FieldConfig, FieldUploads } from "./field-types";
import { sectionFields, sectionRepeats, type FormSection } from "./form-sections";
import { hiddenPaths, isHiddenPath } from "./form-visibility";
import { useFormUploads } from "./use-form-uploads";
import { FormSubmitError } from "./form-submit-error";
import { omitPath } from "./omit-path";
import { isOptionalPath } from "./schema-paths";
import { emptyTextAsUndefined } from "./empty-text";
import { cloneValue } from "./repeat-values";
import { createKitErrorMap } from "../../lib/error-map";
import { deepEqual } from "../../lib/deep-equal";
import { errorDetail } from "../../lib/error-detail";
import { formBase, leafEntries, mergeDeep } from "../../lib/form-base";
import { warnOnce } from "../../lib/dev-warning";
import { useKit } from "../../lib/kit-provider";
import {
  applyFieldError,
  applySubmitError,
  buildResolver,
  changedLeaves,
  checkShowFields,
  errorList,
  sentAsBase,
  unexpectedErrorText,
  warnDisabledFieldErrors,
  withLeavesFrom,
  type LatestOptions,
} from "./form-controller-helpers";

export interface FormControllerOptions<S extends z.ZodObject> {
  schema: S;
  sections: FormSection<z.infer<S>>[];
  /** Parcial em qualquer nível (objeto aninhado incluso). */
  defaultValues?: DefaultValues<z.infer<S>>;
  onSubmit: (values: z.infer<S>) => void | Promise<void>;
  /** Chamado depois de um envio que deu certo (o `FormDialog` fecha aqui). */
  onSubmitted?: () => void;
  /**
   * O envio que dá certo faz do enviado a nova base, com os valores na tela
   * mantidos (`sentAsBase`). O `FormBuilder` liga; o `FormDialog`, que fecha
   * ao enviar, não.
   */
  sentBecomesBase?: boolean;
  /** Ver `FormBuilderProps.onDirtyChange`. */
  onDirtyChange?: (dirty: boolean) => void;
  /** Ver `FormBuilderProps.onSubmitError`. */
  onSubmitError?: (error: unknown) => string | void;
  /** Recebe o `handle` (ver `FormBuilderProps.formRef`). */
  formRef?: Ref<FormBuilderHandle<z.infer<S>>>;
  /** Quem usa o controller, para os avisos de dev (`FormBuilder "<name>": ...`). */
  component?: "FormBuilder" | "FormDialog";
  /** Ver `FormBuilderProps.validateOn`. Padrão `"submit"`. */
  validateOn?: ValidateOn;
  /**
   * O envio como o botão o faz, para o `submit()` do handle: quem monta
   * recusa o que o botão recusa (desabilitado, só leitura, carregando, etapa
   * que não é a última) e faz o que o botão faz em volta, chamando o `submit`
   * do controller. Lido na hora da chamada. Sem ele, o handle chama o
   * `submit` direto.
   */
  submitAction?: () => Promise<boolean>;
}

/** Quando o campo valida: no envio, ao sair do campo ou a cada mudança. */
export type ValidateOn = "submit" | "blur" | "change";

// O `validateOn` nos modos do react-hook-form (antes e depois do primeiro envio).
const validationModes = {
  submit: { mode: "onSubmit", reValidateMode: "onChange" },
  blur: { mode: "onBlur", reValidateMode: "onBlur" },
  change: { mode: "onChange", reValidateMode: "onChange" },
} as const;

/**
 * A base do formulário a partir de valores parciais: o vazio de texto como
 * `undefined` (`emptyTextAsUndefined`), os itens das seções repetíveis e a
 * chave de todo campo (`formBase`).
 */
export function initialValues(sections: readonly FormSection[], values: object | undefined) {
  // A base primeiro (cria os itens do `newItem`) e o vazio de texto depois:
  // o item novo também sai com `undefined`, como o que a pessoa digita.
  return emptyTextAsUndefined(sections, formBase(sections, values));
}

/**
 * O formulário visto de fora, pelo `formRef` do `FormBuilder` (e do
 * `FormDialog`). As funções não mudam de identidade entre renderizações.
 */
export interface FormBuilderHandle<V extends FieldValues = FieldValues> {
  /** Nova base (isDirty volta a false). Sem argumento, volta à base atual. */
  reset(values?: DefaultValues<V>): void;
  /** Valida tudo, mostra os erros e devolve se passou. */
  validate(): Promise<boolean>;
  /** Tira os erros dos campos e o erro geral do topo. */
  resetValidation(): void;
  /** Escreve nos campos; conta como alteração (dirty: false para não contar). */
  setValues(values: DeepPartial<V>, options?: { dirty?: boolean }): void;
  /** Os valores como estão nos campos (antes do schema transformar). */
  getValues(): V;
  /**
   * Erros nos campos, por caminho (`itens.0.qtd`). Uma lista mostra o
   * primeiro e os demais no selo "+N". Caminho fora do schema avisa em dev.
   */
  setErrors(errors: Record<string, string | readonly string[]>): void;
  /** Há alteração em relação à base. */
  isDirty(): boolean;
  /**
   * O envio do botão: valida (sem os campos escondidos por `show`), passa
   * pelo schema, chama o `onSubmit` e faz do enviado a base. Devolve `true`
   * só se validou e o `onSubmit` não lançou; `false`, sem enviar, com o
   * formulário desabilitado, só leitura, carregando os valores, já enviando
   * ou (no `FormDialog`) com a caixa fechada ou antes da última etapa. No
   * `FormDialog`, o envio que dá certo fecha a caixa, como o botão.
   */
  submit(): Promise<boolean>;
}

export interface FormController {
  form: UseFormReturn<FieldValues>;
  fields: FieldConfig[];
  /** Erros gerais do último envio (sem campo visível para mostrar). */
  formErrors: string[];
  /**
   * Valida, chama o `onSubmit` e, se deu certo, o `onSubmitted`. Devolve se
   * deu certo; com um envio em curso, ignora e devolve `false`.
   */
  submit: (event?: React.BaseSyntheticEvent) => Promise<boolean>;
  /** O envio dos arquivos de um campo (ver `FieldUploads`). */
  uploadsOf: (name: string) => FieldUploads;
  /**
   * Quantas tentativas de envio (ou de avançar etapa) acharam erro. Cada uma
   * faz os campos com erro tremerem e abre a seção recolhida que tem erro.
   */
  invalidAttempt: number;
  /**
   * Conta uma tentativa com erro e desenha na hora (`flushSync`): a seção
   * recolhida já está aberta quando o foco procura o primeiro campo com erro.
   */
  revealInvalid: () => void;
  /**
   * O campo do caminho é obrigatório no schema (`isOptionalPath` dá `false`).
   * Caminho que o schema não conhece não é obrigatório. Liga o `aria-required`
   * e a marca do rótulo.
   */
  isRequired: (name: string) => boolean;
  /** O acesso de fora (`formRef`); o mesmo objeto a vida toda. */
  handle: FormBuilderHandle;
  /**
   * Nova base a partir de valores parciais (`initialValues`: vazio de texto
   * como `undefined`, itens das repetíveis, chave de todo campo); sem
   * argumento, a base dos campos vazios.
   */
  resetTo: (values?: object) => void;
  /**
   * O formulário é do app (`FormSections`): o kit não mexe nos valores. O
   * vazio de texto fica `""` (sem virar `undefined`) e o item novo da
   * repetível entra como o `newItem`, com o campo de texto que falta como `""`
   * (`newAppRepeatItem`).
   */
  appForm: boolean;
}

/**
 * O que a grade (seções, células de campo e repetível) usa do controller. O
 * `FormBuilder` e o `FormDialog` passam o `FormController` inteiro; o
 * `FormSections` passa o `useExternalFormController`, sobre o `useForm` do app.
 */
export type FormGridController = Pick<
  FormController,
  "form" | "invalidAttempt" | "revealInvalid" | "isRequired" | "uploadsOf" | "appForm"
>;

/**
 * `defaultValues` que muda depois (dado que chega) entra por baixo da base
 * atual, só nas chaves que mudaram nele em relação ao anterior: a carga do
 * `loadDefaults`, o `setValues(..., { dirty: false })` e a base pós-envio
 * ficam nas outras chaves. O que a pessoa editou fica (`keepDirtyValues`), e
 * erros, tocados e o estado de enviado também.
 *
 * Igualdade profunda decide (o `Date` pelo instante): objeto inline recriado
 * a cada render não muda nada. Um `new Date()` inline é outro instante a cada
 * render do pai: o campo, enquanto não editado, segue o último; para fixar,
 * passe um `Date` estável (`useMemo`, constante). Não é o `values` do
 * react-hook-form: o `resetOptions` dele valeria para todo `reset`
 * (Descartar, `formRef.reset`), que deve trocar tudo.
 *
 * A base atual vem do estado vivo (`useLiveFormState`), não do `formState`:
 * outro `reset` no mesmo commit (um `setValues(..., { dirty: false })` no
 * efeito de um irmão) ainda não desenhou, e o retrato do render o perderia.
 */
function useBaseFromDefaults(
  form: UseFormReturn<FieldValues>,
  sections: readonly FormSection[],
  defaults: Record<string, unknown>,
  live: { readonly current: LiveFormState },
) {
  const applied = useRef(defaults);
  useEffect(() => {
    const changed = changedLeaves(applied.current, defaults);
    applied.current = defaults;
    if (changed.length === 0) return;
    // O que entra na base passa pela mesma normalização da abertura (itens
    // das repetíveis com a chave de cada campo): trocar o array não conta como alteração.
    const normalized = initialValues(sections, defaults);
    const base = withLeavesFrom(live.current.base, normalized, changed);
    const keep = {
      keepErrors: true,
      keepTouched: true,
      keepIsSubmitted: true,
      keepSubmitCount: true,
    };
    // `keepDirty`: sem ele, o `reset` publica `isDirty: false` por um instante
    // (o `onDirtyChange` e a `saveBar` piscariam) até o render seguinte corrigir.
    form.reset(base, { ...keep, keepDirtyValues: true, keepDirty: true });
    // Se a base nova passou a valer o que a pessoa editou, nada fica pendente:
    // o `reset` com `keepValues` recalcula o `isDirty` (o `keepDirty` o manteria).
    if (deepEqual(form.getValues(), base)) form.reset(base, { ...keep, keepValues: true });
  });
}

/**
 * Coração do `FormBuilder` e do `FormDialog`: react-hook-form com
 * `zodResolver`. A tela nunca chama `useForm`; quem tem `FormDialog` monta
 * este hook acima do diálogo, para nada se perder ao trocar de modo.
 *
 * Campo com `show` falso sai da validação: o schema roda sem a chave
 * (`omitPath`, que desce em nome com ponto), então o valor escondido não
 * bloqueia o envio nem chega ao `onSubmit`. A seção com `show` falso tira
 * todos os campos dela, e a repetível com `show` falso tira o array inteiro
 * (`hiddenPaths`). Refinement (`refine`,
 * `superRefine`) no objeto do caminho continua valendo, sobre o valor sem a
 * chave. Campo com `show` que o schema obriga avisa em dev: escondido, ele não
 * chega ao `onSubmit`, e o tipo deve dizer isso (`.optional()`).
 *
 * O vazio de texto (`text`, `textarea`, `secret`, `otp`) é `undefined` no
 * formulário: na digitação (a célula troca o `""`), nos valores iniciais e em
 * todo reset. `defaultValues` que muda (igualdade profunda) vira a nova base
 * sem apagar o que a pessoa já editou (`keepDirtyValues`).
 *
 * O envio dos arquivos de cada campo (`uploadsOf`, `useFormUploads`) mora
 * aqui, não no campo: o bloqueio que ele causa (arquivo do valor enviando ou
 * com envio que falhou) segue o estado do envio, não a montagem do campo.
 * Voltar de etapa no `FormDialog` ou esconder e mostrar por `show` não o
 * apaga, e o envio que termina com o campo desmontado atualiza o estado. O
 * bloqueio entra na validação como erro do campo, menos com o campo
 * escondido por `show`.
 *
 * O que bloqueia o envio além das regras do schema:
 * - **data em digitação:** o campo de data põe no valor um `Date` inválido
 *   enquanto o texto não é uma data aceita. Quem barra é o `z.date()` do
 *   schema do consumidor; um schema sem `z.date()` na chave deixa passar.
 * - **arquivo:** o resolver dá erro no campo enquanto um arquivo do valor
 *   está enviando ou teve o envio falho (o erro some quando o envio termina
 *   bem ou o arquivo sai do valor).
 *
 * A validação junta todos os erros de cada campo (`criteriaMode: "all"`),
 * não só o primeiro. Seção repetível sem array no valor inicial começa com os
 * itens vazios dela (`withRepeatDefaults`), sem contar como alteração. Erro
 * do servidor em `nome.índice.campo` de um item que existe vai para o campo.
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
  sentBecomesBase = false,
  onDirtyChange,
  onSubmitError,
  formRef,
  component = "FormBuilder",
  validateOn = "submit",
  submitAction,
}: FormControllerOptions<S>): FormController {
  // Memorizado pela lista de seções: o `controller` fica estável entre renders.
  const fields = useMemo(() => sectionFields(sections as FormSection[]), [sections]);
  checkShowFields(schema, sections as FormSection[], component);

  // O resolver lê a config mais recente sem recriar o formulário.
  const { messages, locale } = useKit();
  const errorMapRef = useRef(createKitErrorMap(messages, locale));
  const fieldsRef = useRef(fields);
  const repeats = sectionRepeats(sections as FormSection[]);
  const repeatsRef = useRef(repeats);
  useEffect(() => {
    fieldsRef.current = fields;
    repeatsRef.current = repeats;
    errorMapRef.current = createKitErrorMap(messages, locale);
  });

  const messagesRef = useRef(messages);
  const options: LatestOptions = {
    schema,
    sections: sections as FormSection[],
    component,
    validateOn,
    onDirtyChange,
    onSubmitError,
    submitAction,
  };
  const latest = useRef(options);
  useEffect(() => {
    messagesRef.current = messages;
    latest.current = options;
  });

  // `uploads` nasce depois do formulário; o resolver só o lê ao validar.
  const resolver = buildResolver(schema, {
    latest,
    errorMapRef,
    uploads: () => uploads,
    requiredMessage: () => messagesRef.current.required,
  });

  // O `defaultValues` já sem o vazio de texto; a base completa sai dele.
  const defaults = emptyTextAsUndefined(sections as FormSection[], defaultValues);
  // Calculada uma vez: o `newItem` em função não roda a cada render.
  const [initial] = useState(() => initialValues(sections as FormSection[], defaultValues));
  const form = useForm<FieldValues>({
    resolver,
    defaultValues: initial as DefaultValues<FieldValues>,
    ...validationModes[validateOn],
    // Todos os erros de cada campo (não só o primeiro): o campo mostra o
    // primeiro e os demais no selo "+N".
    criteriaMode: "all",
  });
  const live = useLiveFormState(form, latest, initial);
  useBaseFromDefaults(form, sections as FormSection[], defaults, live);
  const uploads = useFormUploads(form, messagesRef);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [invalidAttempt, setInvalidAttempt] = useState(0);
  const countInvalid = useCallback(() => setInvalidAttempt((count) => count + 1), []);
  const revealInvalid = useCallback(() => flushSync(countInvalid), [countInvalid]);

  // O envio em curso deu certo (validou e o `onSubmit` não lançou).
  const succeeded = useRef(false);
  const handleSubmit = form.handleSubmit(
    async (values) => {
      setFormErrors([]);
      // Os valores crus (como estão nos campos, antes do schema transformar),
      // em cópia funda, e a base de agora: se o envio der certo, o enviado
      // vira a base (`sentAsBase`). A base parseada (`.trim()`, coerção) nunca
      // bateria com a tela.
      const sent = sentBecomesBase ? cloneValue(form.getValues()) : undefined;
      const baseAtSubmit = live.current.base;
      try {
        await onSubmit(values as z.infer<S>);
      } catch (error) {
        if (!(error instanceof FormSubmitError)) {
          // Falha que não é `FormSubmitError` (rede, bug no `onSubmit`): vai ao
          // console em dev, a cada falha (não é aviso de uso, então não é
          // `warnOnce`). O topo mostra o texto do `onSubmitError`; sem ele, o
          // detalhe que o servidor mandou (`errorDetail`, como no `QueryState`
          // e na confirmação); sem nenhum dos dois, a mensagem do kit.
          if (process.env.NODE_ENV !== "production") console.error(error);
          setFormErrors([
            unexpectedErrorText(latest.current.onSubmitError, error, messages.formSubmitError),
          ]);
          return;
        }
        const { first, general } = applySubmitError(error, {
          form,
          sections: latest.current.sections,
          fields: fieldsRef.current,
          repeats: repeatsRef.current,
        });
        // Erro sem campo e sem mensagem geral: ainda assim a pessoa vê o
        // motivo, no idioma do kit.
        if (first === undefined && general.length === 0) general.push(messages.formSubmitError);
        setFormErrors(general);
        if (first !== undefined) {
          // Abre a seção recolhida antes de levar o foco ao campo.
          revealInvalid();
          form.setFocus(first);
        }
        return;
      }
      succeeded.current = true;
      if (sent) sentAsBase(form, sent, { atSubmit: baseAtSubmit, now: live.current.base });
      onSubmitted?.();
      // O react-hook-form chama o `onInvalid` antes de levar o foco ao primeiro
      // campo com erro: a seção recolhida abre a tempo.
    },
    (errors) => {
      warnDisabledFieldErrors(fieldsRef.current, errors, form.getValues());
      revealInvalid();
    },
  );

  const submit = useStableSubmit(handleSubmit, succeeded);

  const handle = useFormHandle({
    form,
    latest,
    live,
    setFormErrors,
    revealInvalid,
    countInvalid,
    submit,
  });
  // O handle é o mesmo objeto a vida toda: o `formRef` não muda a cada render.
  useImperativeHandle(formRef as Ref<FormBuilderHandle> | undefined, () => handle, [handle]);

  const isRequired = useCallback(
    (name: string) => isOptionalPath(schema, name) === false,
    [schema],
  );
  // Sem valores, a base dos campos vazios (não a base atual, como o `reset()` do handle).
  const resetTo = useCallback(
    (values?: object) => handle.reset((values ?? {}) as DefaultValues<FieldValues>),
    [handle],
  );
  const { uploadsOf } = uploads;
  // Um objeto só enquanto nada do que ele leva muda: a célula de campo (em
  // `memo`) não redesenha quando a pessoa digita em outro campo.
  return useMemo(
    () => ({
      form,
      fields,
      formErrors,
      submit,
      uploadsOf,
      invalidAttempt,
      revealInvalid,
      isRequired,
      handle,
      resetTo,
      appForm: false,
    }),
    [
      form,
      fields,
      formErrors,
      submit,
      uploadsOf,
      invalidAttempt,
      revealInvalid,
      isRequired,
      handle,
      resetTo,
    ],
  );
}

/**
 * O `submit` do controller: estável, chama o `handleSubmit` do render mais
 * recente e devolve se o envio deu certo (o `succeeded`, que o envio válido
 * liga). Envio repetido enquanto o anterior corre é ignorado e dá `false`.
 */
function useStableSubmit(
  handleSubmit: (event?: React.BaseSyntheticEvent) => Promise<void>,
  succeeded: { current: boolean },
) {
  const submitting = useRef(false);
  const handleSubmitRef = useRef(handleSubmit);
  useEffect(() => {
    handleSubmitRef.current = handleSubmit;
  });
  return useCallback(
    async (event?: React.BaseSyntheticEvent) => {
      event?.preventDefault();
      if (submitting.current) return false;
      submitting.current = true;
      succeeded.current = false;
      try {
        await handleSubmitRef.current(event);
        return succeeded.current;
      } finally {
        submitting.current = false;
      }
    },
    [succeeded],
  );
}

/** O estado vivo do formulário: se mudou, se já houve envio e a base atual. */
interface LiveFormState {
  dirty: boolean;
  submitted: boolean;
  base: FieldValues;
}

/**
 * O estado vivo (`isDirty`, a base e se já houve envio), pela assinatura do
 * react-hook-form, que avisa na hora de cada `reset` e de cada mudança: o
 * `formState` do render só muda no render seguinte, e duas leituras no mesmo
 * handler (ou dois efeitos do mesmo commit) leriam um retrato velho. O
 * `onDirtyChange` dispara aqui, só na troca de estado, não a cada tecla.
 *
 * A assinatura entra no layout, antes de qualquer efeito comum: o
 * `setValues` que um irmão ou um campo faz pelo `formRef` no efeito de
 * montagem já atualiza a base.
 */
function useLiveFormState(
  form: UseFormReturn<FieldValues>,
  latest: { readonly current: LatestOptions },
  // A base da abertura, a mesma que o `useForm` recebeu.
  initial: FieldValues,
) {
  const live = useRef<LiveFormState>({ dirty: false, submitted: false, base: initial });
  useLayoutEffect(
    () =>
      // `errors` entra para o envio (que não mexe no `isDirty`) também avisar.
      form.subscribe({
        formState: { isDirty: true, errors: true },
        callback: ({ isDirty = false, isSubmitted, defaultValues }) => {
          const state = live.current;
          state.submitted = isSubmitted ?? state.submitted;
          if (defaultValues) state.base = defaultValues as FieldValues;
          if (isDirty === state.dirty) return;
          state.dirty = isDirty;
          latest.current.onDirtyChange?.(isDirty);
        },
      }),
    [form, latest],
  );
  return live;
}

/**
 * O `FormBuilderHandle` do controller: um objeto só a vida toda, que lê as
 * opções mais recentes pelo `latest` e o estado vivo pelo `live`
 * (`useLiveFormState`).
 *
 * Campo com erro revalida quando o valor muda, mesmo antes do primeiro envio
 * (no modo `onSubmit`, o react-hook-form só revalida depois dele): o erro do
 * `validate()` some quando a pessoa corrige, e o do `setErrors` (do
 * servidor) sai quando o campo muda.
 */
function useFormHandle({
  form,
  latest,
  live,
  setFormErrors,
  revealInvalid,
  countInvalid,
  submit,
}: {
  form: UseFormReturn<FieldValues>;
  latest: { readonly current: LatestOptions };
  live: { readonly current: LiveFormState };
  setFormErrors: (errors: string[]) => void;
  revealInvalid: () => void;
  /** Conta uma tentativa com erro sem desenhar na hora (sem `flushSync`). */
  countInvalid: () => void;
  /** O `submit` do controller (estável), quando quem monta não dá o `submitAction`. */
  submit: () => Promise<boolean>;
}): FormBuilderHandle {
  useEffect(() => {
    // Só avisos com valor novo (digitação ou `setValue`), não os da validação.
    const watcher = form.watch((_values, { name, type }) => {
      if (!name || !form.getFieldState(name).invalid) return;
      // A digitação que o próprio react-hook-form já revalida (`validateOn`
      // "change", ou "submit" depois do primeiro envio) não ganha outra rodada.
      const { validateOn } = latest.current;
      const revalidatedByMode =
        validateOn === "change" || (validateOn === "submit" && live.current.submitted);
      if (type === "change" && revalidatedByMode) return;
      void form.trigger(name);
    });
    return () => watcher.unsubscribe();
  }, [form, latest, live]);

  const [handle] = useState<FormBuilderHandle>(() => ({
    reset: (values) => {
      setFormErrors([]);
      if (values === undefined) form.reset();
      else form.reset(initialValues(latest.current.sections, values));
    },
    validate: async () => {
      const valid = await form.trigger();
      // Como no envio: abre a seção recolhida com erro e faz o campo tremer.
      if (!valid) revealInvalid();
      return valid;
    },
    resetValidation: () => {
      form.clearErrors();
      setFormErrors([]);
    },
    setValues: (given, options) => {
      const dirty = options?.dirty !== false;
      // O vazio de texto entra como `undefined`, como na digitação.
      const values = emptyTextAsUndefined(latest.current.sections, given);
      // Campo a campo: `setValue` num objeto inteiro trocaria os vizinhos não citados.
      for (const [name, value] of leafEntries(values)) {
        form.setValue(name, value, {
          shouldDirty: dirty,
          // Depois do primeiro envio, o campo revalida ao mudar (como ao digitar).
          shouldValidate: live.current.submitted,
        });
      }
      if (dirty) return;
      // Sem contar como alteração: o escrito entra na base, e o resto da base fica.
      const base = formBase(latest.current.sections, live.current.base);
      form.reset(mergeDeep(base, values), {
        keepValues: true,
        keepErrors: true,
        keepTouched: true,
        keepIsSubmitted: true,
        keepSubmitCount: true,
      });
    },
    getValues: () => form.getValues(),
    setErrors: (errors) => {
      const { schema, component, sections } = latest.current;
      const hidden = hiddenPaths(sections, form.getValues());
      let shown = false;
      for (const [name, value] of Object.entries(errors)) {
        if (isOptionalPath(schema, name) === undefined) {
          warnOnce(
            `${component} "${name}": o campo não está no schema; o erro fica guardado, mas nenhum campo o mostra. Confira o caminho (\`itens.0.qtd\`).`,
          );
        } else if (isHiddenPath(hidden, name)) {
          warnOnce(
            `${component} "${name}": o campo está escondido por \`show\`; o erro fica guardado, mas não aparece até o campo voltar.`,
          );
        }
        applyFieldError(form, name, value);
        shown ||= errorList(value).length > 0;
      }
      // Como no envio: abre a seção recolhida que tem o campo com erro.
      if (shown) countInvalid();
    },
    isDirty: () => live.current.dirty,
    // O mesmo caminho do botão de quem monta (o `FormBuilder`, o `FormDialog`).
    submit: () => (latest.current.submitAction ?? submit)(),
  }));
  return handle;
}

/**
 * O controller da grade sobre o `useForm` do app (`FormSections`). O app é
 * dono do formulário: o kit não reinicia, não normaliza e não valida.
 *
 * - A validação é a do app (o resolver e o modo do `useForm` dele); nada de
 *   `required` vindo do schema (`isRequired` é sempre `false`).
 * - O envio de arquivo funciona (estado aqui, por `File`), mas não bloqueia o
 *   envio do app.
 * - A tentativa de envio com erro (o `submitCount` do app sobe com erros)
 *   conta como tentativa: os campos com erro tremem e a seção recolhida com
 *   erro abre antes de o react-hook-form levar o foco ao primeiro campo.
 *
 * Estável enquanto o `form` e o contador de tentativas não mudam: as células
 * de campo (em `memo`) não redesenham a cada tecla.
 */
export function useExternalFormController(form: UseFormReturn<FieldValues>): FormGridController {
  const { messages } = useKit();
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  });
  const { uploadsOf } = useFormUploads(form, messagesRef);
  const [invalidAttempt, setInvalidAttempt] = useState(0);
  const revealInvalid = useCallback(
    () => flushSync(() => setInvalidAttempt((count) => count + 1)),
    [],
  );
  useEffect(() => {
    let seen = form.formState.submitCount;
    // O react-hook-form avisa o `submitCount` depois do primeiro foco no erro
    // e tenta o foco de novo num `setTimeout`: a seção aberta aqui, na hora
    // (`flushSync`), já está aberta nessa segunda vez. O `reset` do app zera
    // a contagem sem contar tentativa.
    return form.subscribe({
      formState: { submitCount: true },
      callback: ({ submitCount = 0, errors }) => {
        const grew = submitCount > seen;
        seen = submitCount;
        if (grew && errors && Object.keys(errors).length > 0) revealInvalid();
      },
    });
  }, [form, revealInvalid]);
  const isRequired = useCallback(() => false, []);
  return useMemo(
    () => ({ form, invalidAttempt, revealInvalid, isRequired, uploadsOf, appForm: true }),
    [form, invalidAttempt, revealInvalid, isRequired, uploadsOf],
  );
}
