import { useId, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import type { FieldValues } from "react-hook-form";

import { Card } from "../content/card/card";
import { FieldCell } from "./form-field-cell";
import { sectionEntries, type FormEntry, type FormSection } from "./form-sections";
import { RepeatEntry } from "./form-repeat";
import { isFieldVisible, type FormController } from "./use-form-controller";
import { cn } from "../../lib/utils";
import { KitIcon } from "../../lib/kit-icon";
import { Collapsible, CollapsibleContent } from "../../primitives/collapsible";

// Fio no topo que separa uma seção da anterior; a primeira fica sem fio.
const sectionRuleClass = "border-t border-border pt-5 first:border-t-0 first:pt-0";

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
 * o título vira o botão que a abre e fecha. Uso interno do kit.
 */
export function FormSectionView({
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
