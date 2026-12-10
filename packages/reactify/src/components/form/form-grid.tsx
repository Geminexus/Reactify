import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { FieldValues } from "react-hook-form";

import { Card, type CardProps } from "../content/card/card";
import { FieldCell, fieldPresence, useColSpanClass } from "./form-field-cell";
import type { ContentEntry, FormEntry, FormSection } from "./form-sections";
import { isEntryVisible, isSectionVisible, sectionNamedEntries } from "./form-visibility";
import { RepeatEntry, type RepeatClassNames } from "./form-repeat";
import type { FormBuilderSlotProps } from "./form-builder";
import type { FormGridController } from "./use-form-controller";
import { mergeSlotProps, type SlotProps } from "../../lib/customization";
import { cn } from "../../lib/utils";
import { KitIcon } from "../../lib/kit-icon";
import { Collapsible, CollapsibleContent } from "../../primitives/collapsible";

// Fio no topo que separa uma seção da anterior. A primeira visível fica sem
// ele por prop (`first`), não por `first:`: a variante venceria o `p-4` ou o
// `border` que o app põe em `classNames.section` (o cartão perderia o topo).
const sectionRuleClass = "border-t border-border pt-5";

/** Nível do título da seção: o `headingLevel` do formulário e, nas de dentro, um a mais (até 4). */
export type SectionLevel = 2 | 3 | 4;

interface SectionViewProps {
  controller: FormGridController;
  section: FormSection;
  formId: string;
  /**
   * Valores atuais, para o `show` e o conteúdo. Só acompanham a digitação
   * quando alguma entrada depende deles (`dependsOnValues`).
   */
  values: FieldValues;
  /** Nível do título (`headingLevel` do `FormBuilder`); as de dentro ganham +1, até 4. */
  level: SectionLevel;
  /** A parte `section` do `FormBuilder`, em toda seção (inclusive as de dentro). */
  sectionClassName?: string;
  /** A primeira seção visível do formulário: sem o fio do topo. */
  first?: boolean;
  /** As partes `grid`, `sectionToggle`, `repeatItem`, `repeatItemTitle` e `repeatAdd` do `FormBuilder`. */
  repeatClassNames?: RepeatClassNames;
  /** O `slotProps.card` do formulário: as props do `Card` de cada seção. */
  cardProps?: SlotProps<FormBuilderSlotProps>["card"];
  /** O `slotProps.repeatItemCard` do formulário: as props do `Card` de cada item da repetível. */
  repeatCardProps?: SlotProps<FormBuilderSlotProps>["repeatItemCard"];
}

/**
 * Uma seção do formulário, desenhada pelo `Card` plain do kit: título e
 * descrição opcionais, os campos em grade e as seções de dentro. Recolhível,
 * o título vira o botão que a abre e fecha. Escondida (`show` falso, ou sem
 * nenhuma entrada visível), não desenha nada, nem título. Uso interno do kit.
 */
export function FormSectionView({
  controller,
  section,
  formId,
  values,
  level,
  sectionClassName,
  first = false,
  repeatClassNames,
  cardProps,
  repeatCardProps,
}: SectionViewProps) {
  if (!isSectionVisible(section, values)) return null;
  const className = cn(!first && sectionRuleClass, sectionClassName, section.className);
  const content = (
    <>
      <EntryGrid
        controller={controller}
        entries={section.fields}
        formId={formId}
        values={values}
        repeatClassNames={repeatClassNames}
        repeatCardProps={repeatCardProps}
        className={repeatClassNames?.grid}
      />
      {section.sections?.map((child, index) => (
        <FormSectionView
          key={child.id ?? index}
          controller={controller}
          section={child}
          formId={formId}
          values={values}
          level={Math.min(level + 1, 4) as SectionLevel}
          sectionClassName={sectionClassName}
          repeatClassNames={repeatClassNames}
          cardProps={cardProps}
          repeatCardProps={repeatCardProps}
        />
      ))}
    </>
  );
  if (section.collapsible || section.defaultOpen !== undefined) {
    return (
      <CollapsibleFormSection
        controller={controller}
        section={section}
        level={level}
        className={className}
        cardProps={cardProps}
        toggleClassName={repeatClassNames?.sectionToggle}
      >
        {content}
      </CollapsibleFormSection>
    );
  }
  return (
    <Card
      {...sectionCardProps(cardProps, className)}
      title={section.title}
      subtitle={section.description}
      headingLevel={level}
    >
      {content}
    </Card>
  );
}

/** O que o kit passa ao `Card` da seção (`plain`, a classe da parte) e o `slotProps.card` por cima. */
function sectionCardProps(cardProps: SectionViewProps["cardProps"], className?: string) {
  return mergeSlotProps<CardProps>({ variant: "plain", className }, cardProps);
}

/** Algum campo da seção (ou das de dentro) tem erro agora. */
function sectionHasError(section: FormSection, controller: FormGridController) {
  return sectionNamedEntries([section]).some(
    (entry) => controller.form.getFieldState(entry.name).invalid,
  );
}

/**
 * Seção recolhível: o título é um botão de abrir e fechar (`aria-expanded`,
 * `aria-controls`). Recolher é só visual: o painel fica montado e escondido,
 * com os campos registrados e os valores intactos. Começa aberta, ou fechada
 * com `defaultOpen: false`. Erro dentro da seção recolhida (envio,
 * `validate()` ou `setErrors`) a abre, antes de o foco ir ao campo.
 */
function CollapsibleFormSection({
  controller,
  section,
  level,
  className,
  cardProps,
  toggleClassName,
  children,
}: {
  controller: FormGridController;
  section: FormSection;
  level: SectionLevel;
  className?: string;
  cardProps?: SectionViewProps["cardProps"];
  toggleClassName?: string;
  children: ReactNode;
}) {
  const panelId = useId();
  // Quem monta já com erro dentro (diálogo aberto depois, seção que volta por
  // `show`) nasce aberta: o erro não pode ficar escondido.
  const [open, setOpen] = useState(
    () => (section.defaultOpen ?? true) || sectionHasError(section, controller),
  );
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
      data-slot="form-builder-section-toggle"
      aria-expanded={open}
      aria-controls={panelId}
      onClick={() => setOpen(!open)}
      // 44px de alvo no celular; a partir de `sm`, a altura do título.
      className={cn(
        "-mx-1 inline-flex min-h-11 items-center gap-2 rounded-xs px-1 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:focus-outline-flush sm:min-h-0",
        toggleClassName,
      )}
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
      {...sectionCardProps(cardProps, className)}
      title={toggle}
      subtitle={section.description}
      headingLevel={level}
    >
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleContent id={panelId} keepMounted>
          <div className="flex flex-col gap-4">{children}</div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

/**
 * Conteúdo da grade (`type: "content"`): o `render` com os valores atuais,
 * na largura do `colSpan`, entrando e saindo como o campo.
 */
function ContentCell({ entry, values }: { entry: ContentEntry; values: FieldValues }) {
  const width = useColSpanClass(entry.colSpan);
  return (
    <motion.div
      {...fieldPresence()}
      className={cn("min-w-0 overflow-clip [overflow-clip-margin:3px]", width)}
    >
      <div className="pb-5">{entry.render(values)}</div>
    </motion.div>
  );
}

/** Campos, seções repetíveis e conteúdo em grade de 12 colunas. */
function EntryGrid({
  controller,
  entries,
  formId,
  values,
  repeatClassNames,
  repeatCardProps,
  className,
}: {
  controller: FormGridController;
  entries: readonly FormEntry[];
  formId: string;
  values: FieldValues;
  repeatClassNames?: RepeatClassNames;
  repeatCardProps?: SectionViewProps["repeatCardProps"];
  className?: string;
}) {
  return (
    // Sem `gap-y`: o vão entre linhas é o `pb-5` de cada campo, que entra na
    // altura animada e recolhe junto quando o campo sai. A margem negativa
    // tira o vão da última linha.
    <div
      data-slot="form-builder-grid"
      className={cn("-mb-5 grid grid-cols-12 gap-x-4 empty:mb-0", className)}
    >
      <AnimatePresence initial={false}>
        {entries.map((entry) => {
          if (!isEntryVisible(entry, values)) return null;
          if (entry.type === "content") {
            return <ContentCell key={`content:${entry.id}`} entry={entry} values={values} />;
          }
          if (entry.type === "repeat") {
            return (
              <div key={entry.name} className="col-span-12 min-w-0 pb-5">
                <RepeatEntry
                  controller={controller}
                  config={entry}
                  formId={formId}
                  classNames={repeatClassNames}
                  cardProps={repeatCardProps}
                />
              </div>
            );
          }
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
