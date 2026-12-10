import { useState, type ReactNode } from "react";

import { Button } from "../actions/button/button";
import { Dialog, type DialogProps } from "../overlay/dialog/dialog";
import { mergeSlotProps, renderSlot, type ClassNames, type Slots } from "../../lib/customization";
import { useKit } from "../../lib/kit-provider";
import { cn } from "../../lib/utils";

/** Variáveis dos slots do painel: quantos filtros do painel estão aplicados. */
export interface TableFiltersPanelVars {
  count: number;
}

/** Slots do modo painel: `button` (o conteúdo do botão) e `panel` (o corpo do Dialog). */
export type TableFiltersPanelSlots = Slots<{
  button: TableFiltersPanelVars;
  panel: TableFiltersPanelVars;
}>;

/** As props do `Dialog` do painel que o `slotProps.dialog` troca. */
export type TableFiltersDialogProps = Pick<
  DialogProps,
  "size" | "mobile" | "fullscreen" | "className" | "classNames"
>;

interface TableFiltersPanelProps<F extends { name: string }> {
  /** Os campos do painel: Limpar e Aplicar só mexem neles. */
  fields: readonly F[];
  /** Os filtros aplicados (todos, inclusive os `inline`). */
  values: Record<string, unknown>;
  /** Quantos filtros do painel estão aplicados (o contador do botão). */
  count: number;
  /** Aplica o rascunho dos campos do painel, uma vez. */
  onApply: (draft: Record<string, unknown>) => void;
  /** Desenha um campo do painel editando o rascunho. */
  renderField: (field: F, value: unknown, onChange: (value: unknown) => void) => ReactNode;
  slots?: TableFiltersPanelSlots;
  /** Props do `Dialog` (`slotProps.dialog`); vencem o que o painel passa. */
  dialogProps?: TableFiltersDialogProps;
  classNames?: ClassNames<"button" | "counter" | "panel">;
}

/**
 * O rascunho dos campos do painel: toda chave presente, mesmo vazia, para o
 * "Aplicar" depois do "Limpar" tirar os filtros do painel.
 */
function pick(values: Record<string, unknown>, fields: readonly { name: string }[]) {
  return Object.fromEntries(fields.map(({ name }) => [name, values[name]]));
}

/**
 * O botão "Filtros" e o Dialog com os campos do painel (bottom sheet abaixo
 * de `md`, caixa centrada acima). Os campos editam um rascunho, iniciado dos
 * filtros aplicados a cada abertura, sem atraso nem aplicação: só "Aplicar"
 * chama o `onApply`, uma vez, e fecha. "Limpar" esvazia o rascunho sem
 * aplicar. Fechar por X, Esc ou clique fora descarta o rascunho, sem
 * perguntar: os filtros aplicados continuam como estavam.
 */
export function TableFiltersPanel<F extends { name: string }>({
  fields,
  values,
  count,
  onApply,
  renderField,
  slots,
  dialogProps,
  classNames,
}: TableFiltersPanelProps<F>) {
  const { messages, icons } = useKit();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Record<string, unknown>>({});

  const openPanel = () => {
    setDraft(pick(values, fields));
    setOpen(true);
  };

  const renderFields = () => (
    <div
      data-slot="table-filters-panel"
      className={cn("flex flex-col gap-4 py-2", classNames?.panel)}
    >
      {fields.map((field) => (
        <div key={field.name} className="min-w-0">
          {renderField(field, draft[field.name], (value) =>
            setDraft((current) => ({ ...current, [field.name]: value })),
          )}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <Button
        variant="outlined"
        color="neutral"
        aria-haspopup="dialog"
        onClick={openPanel}
        className={cn("shrink-0", classNames?.button)}
      >
        {/* O nome acessível sai do conteúdo ("Filtros 1 ativo"), que contém o texto visível. */}
        {renderSlot(slots?.button, { count }, () => (
          <>
            {icons.filter}
            {messages.filters}
            {count > 0 && (
              <>
                {" "}
                <span
                  data-slot="table-filters-counter"
                  className={cn(
                    "inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-caption text-primary-foreground tabular-nums",
                    classNames?.counter,
                  )}
                >
                  {count}
                </span>{" "}
                <span className="sr-only">{messages.filtersActive(count)}</span>
              </>
            )}
          </>
        ))}
      </Button>
      <Dialog
        {...mergeSlotProps<TableFiltersDialogProps>({ mobile: "sheet" }, dialogProps)}
        open={open}
        onOpenChange={setOpen}
        title={messages.filters}
        actions={
          <>
            <Button variant="text" color="neutral" onClick={() => setDraft(pick({}, fields))}>
              {messages.filtersClear}
            </Button>
            <Button
              variant="flat"
              color="primary"
              onClick={() => {
                onApply(draft);
                setOpen(false);
              }}
            >
              {messages.filtersApply}
            </Button>
          </>
        }
      >
        {renderSlot(slots?.panel, { count }, renderFields)}
      </Dialog>
    </>
  );
}
