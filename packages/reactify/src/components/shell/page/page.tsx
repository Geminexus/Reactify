import type { ReactNode } from "react";

import { ActionBar } from "../../actions/action-bar/action-bar";
import type { ActionConfig } from "../../actions/action-menu/action-menu";
import { Button } from "../../actions/button/button";
import { Alert, type AlertProps } from "../../feedback/alert/alert";
import { Tabs, type TabsProps } from "../../navigation/tabs/tabs";
import { cn } from "../../../lib/utils";
import { IconSlot } from "../../../lib/icon-slot";
import { useKit } from "../../../lib/kit-provider";

/** Um aviso fixo no topo da página; `id` é a chave estável na lista. */
export type PageAlert = AlertProps & { id: string };

export interface PageSaveBar {
  /** Há alteração não salva. Sem ela, a barra não aparece. */
  dirty: boolean;
  onSave: () => void;
  /** "Descartar": volta ao que estava salvo. */
  onReset: () => void;
  /** Gravação em andamento: os dois botões ficam bloqueados. */
  saving?: boolean;
}

export interface PageProps {
  /** Trilha até a página (o `Breadcrumbs` do kit), acima do cabeçalho. */
  breadcrumbs?: ReactNode;
  /** Nome da página ou do recurso aberto; título longo quebra em vez de estourar. */
  title: string;
  /**
   * Linha de identificação ao lado do título: o código curto do registro
   * ("Nº 4F2A9C", em mono tabular) e o carimbo de estado. A tela monta; o kit
   * só reserva o lugar.
   */
  meta?: ReactNode;
  /** Uma frase sobre a página, sob o título; quebra linha, sem corte. */
  description?: string;
  /** Ícone numa placa à esquerda do título. Decorativo. */
  icon?: ReactNode;
  /** Ações da página, na `ActionBar` do cabeçalho. */
  actions?: ReadonlyArray<ActionConfig>;
  /** A ação principal da página, sempre à vista no fim da barra. */
  primaryAction?: ActionConfig;
  /** Abas abaixo do cabeçalho (mesma config do `Tabs` do kit). */
  tabs?: TabsProps;
  /** Avisos da página (props do `Alert` com `id`), entre o cabeçalho e as abas. */
  alerts?: ReadonlyArray<PageAlert>;
  /**
   * Ocupa a altura toda do contêiner e entrega ao conteúdo o espaço que sobra
   * (conversa, editor, canvas). Sem ele, a página rola com o documento.
   */
  fill?: boolean;
  /**
   * Barra de salvar no pé da página: aparece com `dirty` e oferece Salvar
   * (`onSave`) e Descartar (`onReset`).
   */
  saveBar?: PageSaveBar;
  /** Conteúdo da página, abaixo do cabeçalho, dos avisos e das abas. */
  children?: ReactNode;
}

/**
 * Estrutura de uma página: cabeçalho (ícone, título, descrição e ações),
 * avisos, abas e conteúdo. Com `saveBar`, a barra de salvar aparece presa ao
 * pé só enquanto houver alteração pendente.
 */
export function Page({
  breadcrumbs,
  title,
  meta,
  description,
  icon,
  actions,
  primaryAction,
  tabs,
  alerts,
  fill = false,
  saveBar,
  children,
}: PageProps) {
  const hasActions = Boolean(primaryAction) || (actions?.length ?? 0) > 0;

  return (
    <div
      data-slot="page"
      className={cn(
        "flex w-full min-w-0 flex-col gap-5 px-4 py-5 md:px-8 md:py-7",
        fill && "h-full min-h-0",
      )}
    >
      {breadcrumbs}
      <header className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          {icon && (
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground">
              <IconSlot className="[&_svg:not([class*='size-'])]:size-4.5">{icon}</IconSlot>
            </span>
          )}
          <div className="flex min-w-0 flex-col gap-1">
            {/* Título longo em pt-BR quebra linha inteiro (sem corte); palavra
                comprida (id, nome de arquivo) quebra em qualquer ponto em vez
                de empurrar a largura. */}
            <h1 className="text-heading text-balance [overflow-wrap:anywhere] text-foreground">
              {title}
            </h1>
            {meta && (
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-meta text-muted-foreground">
                {meta}
              </div>
            )}
            {description && (
              <p className="max-w-[70ch] text-body text-pretty [overflow-wrap:anywhere] text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        </div>
        {hasActions && (
          <div className="shrink-0 sm:max-w-[50%]">
            <ActionBar primary={primaryAction} actions={actions ?? []} overflowBelow={360} />
          </div>
        )}
      </header>

      {alerts && alerts.length > 0 && (
        <div className="flex flex-col gap-2">
          {alerts.map(({ id, ...alert }) => (
            <Alert key={id} {...alert} />
          ))}
        </div>
      )}

      {tabs && <Tabs {...tabs} />}

      <div className={cn("min-w-0", fill && "flex min-h-0 flex-1 flex-col")}>{children}</div>

      {saveBar?.dirty && <SaveBar {...saveBar} />}
    </div>
  );
}

function SaveBar({ onSave, onReset, saving = false }: PageSaveBar) {
  const { messages } = useKit();
  return (
    <div
      role="region"
      aria-label={messages.unsavedChangesLabel}
      className={cn(
        "sticky bottom-0 z-10 -mx-4 mt-auto flex flex-wrap items-center gap-3 border-t border-border bg-background px-4 py-3 md:-mx-8 md:px-8",
        "motion-fade-in",
      )}
    >
      <p className="min-w-0 flex-1 text-ui text-foreground">{messages.unsavedChanges}</p>
      <div className="flex w-full gap-2 sm:w-auto">
        <Button
          variant="outlined"
          color="neutral"
          disabled={saving}
          onClick={onReset}
          className="max-sm:flex-1"
        >
          {messages.discard}
        </Button>
        <Button
          variant="flat"
          color="primary"
          loading={saving}
          onClick={onSave}
          className="max-sm:flex-1"
        >
          {messages.save}
        </Button>
      </div>
    </div>
  );
}
