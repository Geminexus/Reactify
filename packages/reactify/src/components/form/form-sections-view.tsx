import { useId, useMemo, type ReactElement } from "react";
import { FormProvider, useWatch, type FieldValues, type UseFormReturn } from "react-hook-form";

import { FormStateContext } from "./form-field-cell";
import { FormSectionView } from "./form-grid";
import type { FormEntry, FormSection } from "./form-sections";
import { dependsOnValues, firstVisibleSection, resolveSections } from "./form-visibility";
import { useExternalFormController } from "./use-form-controller";
import type { FormBuilderPart } from "./form-builder";
import type { ClassNames } from "../../lib/customization";
import { cn } from "../../lib/utils";
import { useKitDefaults, type KitCommonProps } from "../../lib/kit-defaults";

export interface FormSectionsProps<V extends FieldValues> extends KitCommonProps {
  /**
   * O formulário do app (o retorno do `useForm` dele, com o resolver dele):
   * os campos leem e escrevem nele. Precisa ser a mesma cópia do
   * react-hook-form que o kit usa (é dependência par do pacote).
   */
  form: UseFormReturn<V>;
  /** Seções e campos, como no `FormBuilder` (grade de 12 colunas, repetível, conteúdo). */
  sections?: FormSection<V>[];
  /** Atalho de uma seção sem título; com `sections`, vale `sections` e o kit avisa em dev. */
  fields?: FormEntry<V>[];
  /**
   * Todos os campos desabilitados. O `disabled` do `useForm` do app também
   * desabilita.
   */
  disabled?: boolean;
  /** Todos os campos só para ler (valor visível e focável, sem edição). */
  readonly?: boolean;
  /** Nível do título das seções: `3` (padrão) ou `2`; as de dentro ficam um nível abaixo. */
  headingLevel?: 2 | 3;
  /** Classes da raiz (o bloco das seções). */
  className?: string;
  /**
   * Classes por parte, as do `FormBuilder` (`formBuilderParts`): aqui valem
   * `section`, `repeatItem`, `repeatItemTitle` e `repeatAdd` (sem formulário
   * nem botão, `error`, `actions` e `submit` não aparecem). Somam aos padrões
   * da chave `FormBuilder`.
   */
  classNames?: ClassNames<FormBuilderPart>;
}

/**
 * As seções e a grade do `FormBuilder` dentro do formulário do app: o app tem
 * o `useForm`, o `<form>`, o resolver e o botão de enviar; o kit desenha os
 * campos, que escrevem no `form` dele. Serve para pôr campos do kit num
 * formulário que já existe ou que o app precisa controlar por inteiro.
 *
 * O app é dono do formulário, então o `FormSections` não faz o que o
 * `FormBuilder` faz com o próprio:
 * - não normaliza o vazio de texto (`""` fica `""`, e "digitou e apagou"
 *   conta como alteração no `isDirty` do app quando o valor inicial não era
 *   `""`);
 * - não tem `defaultValues`, `loadDefaults` nem `validateOn`: os valores
 *   iniciais e o modo de validação são os do `useForm` do app;
 * - não marca `required` (sem schema, não sabe o que é obrigatório) e não
 *   tem `formRef`, `saveBar` nem erro geral no topo;
 * - `show` só esconde o campo: o schema do app decide se o escondido valida
 *   (o valor fica no formulário);
 * - o envio de arquivo funciona, mas não bloqueia o envio do app;
 * - o item novo da repetível entra como o `newItem` dá; só o campo de texto
 *   (`text`, `textarea`, `secret`, `otp`) que falta nele nasce `""` (o vazio
 *   que um `z.string()` aceita), e os outros que faltam ficam `undefined`.
 *
 * O envio com erro (o `submitCount` do app sobe com erros) faz os campos com
 * erro tremerem e abre a seção recolhida que tem erro; o foco vai ao primeiro
 * campo com erro, pelo `handleSubmit` do app. O `form` muda de identidade só
 * quando o app troca de formulário: as células não redesenham a cada tecla.
 *
 * @example
 * const form = useForm<Customer>({ resolver: zodResolver(schema), defaultValues });
 * <form onSubmit={form.handleSubmit(save)}>
 *   <FormSections form={form} sections={sections} />
 *   <Button type="submit">Cadastrar</Button>
 * </form>
 */
export function FormSections<V extends FieldValues>(props: FormSectionsProps<V>): ReactElement {
  const { form, sections: givenSections, fields, readonly = false, headingLevel = 3 } = props;
  const { className, classNames } = useKitDefaults("FormBuilder", {
    className: props.className,
    classNames: props.classNames,
    hide: props.hide,
  });
  const appForm = form as unknown as UseFormReturn<FieldValues>;
  const sections = useMemo(
    () => resolveSections("FormSections", givenSections, fields) as FormSection[],
    [givenSections, fields],
  );
  const controller = useExternalFormController(appForm);
  const formId = useId();
  const values = useWatch({ control: appForm.control, disabled: !dependsOnValues(sections) });
  const disabled = props.disabled === true || appForm.formState.disabled === true;
  const state = useMemo(() => ({ disabled, readonly }), [disabled, readonly]);
  const firstVisible = firstVisibleSection(sections, values);
  // Pelas strings, não pelo objeto `classNames` (que pode vir novo a cada render).
  const { repeatItem, repeatItemTitle, repeatAdd } = classNames ?? {};
  const repeatClassNames = useMemo(
    () => ({ item: repeatItem, title: repeatItemTitle, add: repeatAdd }),
    [repeatItem, repeatItemTitle, repeatAdd],
  );

  return (
    // O `FormProvider` deixa o `component` de um campo ler e escrever os
    // vizinhos pelo `useFormContext`, como no `FormBuilder`.
    <FormProvider {...appForm}>
      <FormStateContext.Provider value={state}>
        <div className={cn("flex flex-col gap-6", className)}>
          {sections.map((section, index) => (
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
            />
          ))}
        </div>
      </FormStateContext.Provider>
    </FormProvider>
  );
}
