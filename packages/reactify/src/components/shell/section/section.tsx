import { useId, type ReactNode } from "react";

import { Card } from "../../content/card/card";
import { ActionBar } from "../../actions/action-bar/action-bar";
import type { ActionConfig } from "../../actions/action-menu/action-menu";
import { cn } from "../../../lib/utils";
import { useKitDefaults } from "../../../lib/kit-defaults";

// Bloco da página separado por fio, sem caixa. A variante `card` não tem
// estilo próprio: desenha um `Card` (densidade compacta, 16px de respiro),
// assentado com a sombra curta da seção em quadro e com 20px de respiro a
// partir de 768px, como pede o DESIGN.md.
const plainClass =
  "flex min-w-0 flex-col gap-4 border-t border-border pt-5 first:border-t-0 first:pt-0";

export interface SectionProps {
  /** Título da seção, no nível de `headingLevel`. */
  title?: ReactNode;
  /** Uma frase sobre a seção, sob o título. */
  description?: ReactNode;
  /** Ações da seção, alinhadas ao título. */
  actions?: ReadonlyArray<ActionConfig>;
  /** `plain` (padrão): separa por fio no topo. `card`: quadro com fio e sombra assentada. */
  variant?: "plain" | "card";
  /** Nível do título; `2` dentro de uma `Page`, `3` dentro de outra seção, `4` na seção dentro desta. */
  headingLevel?: 2 | 3 | 4;
  /** Classes extras no `<section>` da raiz (margem, largura). */
  className?: string;
  /** Conteúdo da seção, abaixo do cabeçalho. */
  children: ReactNode;
}

/**
 * Bloco com título dentro de uma página. `plain` separa por fio; `card` é o
 * quadro, desenhado pelo `Card` do kit. Não aninhe `card` dentro de `card`.
 *
 * `variant` aceita padrão pelo `KitProvider` e pelo `KitDefaults` (chave
 * `Section`).
 */
export function Section(allProps: SectionProps) {
  const {
    title,
    description,
    actions,
    variant = "plain",
    headingLevel = 2,
    className,
    children,
  } = useKitDefaults("Section", allProps);
  const headingId = useId();
  const Heading = (["h2", "h3", "h4"] as const)[headingLevel - 2];
  const hasHeader = Boolean(title || description || (actions && actions.length > 0));

  const header = hasHeader && (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        {title && (
          <Heading
            id={headingId}
            className="text-title text-balance [overflow-wrap:anywhere] text-foreground"
          >
            {title}
          </Heading>
        )}
        {description && (
          <p className="max-w-[70ch] text-meta text-pretty text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && actions.length > 0 && (
        <div className="shrink-0">
          <ActionBar actions={actions} />
        </div>
      )}
    </div>
  );

  return (
    <section
      data-slot="section"
      aria-labelledby={title ? headingId : undefined}
      className={cn(variant === "card" ? "min-w-0" : plainClass, className)}
    >
      {variant === "card" ? (
        <Card density="compact" className="shadow-xs md:p-5">
          {header}
          {children}
        </Card>
      ) : (
        <>
          {header}
          {children}
        </>
      )}
    </section>
  );
}
