import { useState, type ComponentProps, type CSSProperties } from "react";

import { Button } from "../../actions/button/button";
import {
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/**
 * As partes da SaveBar, para `classNames`: `indicator` (o ponto de aviso),
 * `text`, `actions` (a linha dos botões), `discard` e `save`.
 */
export const saveBarParts = ["indicator", "text", "actions", "discard", "save"] as const;
export type SaveBarPart = (typeof saveBarParts)[number];

export type SaveBarPlacement = "bottom" | "bottom-start" | "bottom-end" | "top";

/** Os `data-*` de estado da SaveBar, para estilo por CSS. */
export const saveBarStates = [
  {
    part: "root",
    attr: "data-placement",
    values: ["bottom", "bottom-start", "bottom-end", "top"],
    when: "A posição em vigor (`placement`).",
  },
  { part: "root", attr: "data-saving", when: "Gravando (`saving` ou a `Promise` do `onSave`)." },
] as const satisfies readonly StateAttribute<SaveBarPart>[];

// Alinhamento na coluna do conteúdo, por posição.
const alignClasses: Record<SaveBarPlacement, string> = {
  bottom: "self-center",
  "bottom-start": "self-start",
  "bottom-end": "self-end",
  top: "self-center",
};

// Distância da borda do contêiner que rola. O `sticky` mede desde o padding
// dele: o `main` do shell já termina acima da BottomNav (a raiz reserva a
// folga, `--shell-bottom-inset`), e somá-la de novo a duplicaria. Com o
// documento rolando (`scroll="document"` no celular), a app bar presa e a
// `mobileNav` cobrem as bordas da tela: o shell expõe as alturas delas em
// `--shell-sticky-top` e `--shell-sticky-bottom` (`0px` quando o `main` rola).
const BOTTOM_OFFSET = "calc(var(--shell-sticky-bottom, 0px) + var(--spacing) * 4)";
const offsetStyles: Record<SaveBarPlacement, CSSProperties> = {
  bottom: { bottom: BOTTOM_OFFSET },
  "bottom-start": { bottom: BOTTOM_OFFSET },
  "bottom-end": { bottom: BOTTOM_OFFSET },
  top: { top: "calc(var(--shell-sticky-top, 0px) + var(--spacing) * 4)" },
};

export interface SaveBarProps extends Omit<ComponentProps<"div">, "children">, KitCommonProps {
  /** Há alteração não salva. Sem ela, a barra não desenha nada. */
  dirty: boolean;
  /**
   * "Salvar": grava a alteração. Se devolve uma `Promise`, a barra fica em
   * "salvando" até ela terminar (sem precisar de `saving`).
   */
  onSave: () => void | Promise<unknown>;
  /** "Descartar": volta ao que estava salvo. */
  onDiscard: () => void;
  /**
   * Gravação em andamento: Descartar fica desabilitado e Salvar, carregando.
   * Quando passado, vence o automático da `Promise` do `onSave`.
   */
  saving?: boolean;
  /**
   * Onde a pílula fica no contêiner que rola: centro-inferior (padrão),
   * início ou fim embaixo, ou no topo. Quem monta põe a barra no fim do fluxo
   * (`bottom*`) ou no começo (`top`).
   */
  placement?: SaveBarPlacement;
  /** Classes por parte (`saveBarParts`); somam às do kit. */
  classNames?: ClassNames<SaveBarPart>;
  /**
   * Conteúdo das partes. Cada slot recebe `{ saving }` e o padrão
   * (`renderDefault`); `actions` não tem slot: troque `discard` e `save`.
   */
  slots?: Slots<{
    indicator: { saving: boolean };
    text: { saving: boolean };
    discard: { saving: boolean };
    save: { saving: boolean };
  }>;
}

/**
 * A posição que a `SaveBar` vai ter: a da instância, ou a do `KitDefaults`
 * (chave `SaveBar`), ou `bottom`. Quem monta a barra (`Page`, `FormBuilder`)
 * usa isto para decidir onde pô-la no fluxo, com a mesma fonte do `SaveBar`.
 */
export function useSaveBarPlacement(placement?: SaveBarPlacement): SaveBarPlacement {
  return useKitDefaults("SaveBar", { placement }).placement ?? "bottom";
}

/** `Promise` ou outro objeto com `then` (de outra biblioteca ou outro frame). */
function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { then?: unknown }).then === "function"
  );
}

/**
 * "Salvando" automático: liga quando o `onSave` devolve uma `Promise` e
 * desliga quando ela termina, bem ou mal. A falha não é engolida nem tratada
 * aqui: vira rejeição não tratada (o console mostra o erro original), como
 * quando o clique ignorava o retorno do `onSave`. Quem quer mostrar a falha a
 * trata dentro do `onSave`; o `submit()` do `FormBuilder` nunca rejeita
 * (devolve `false` e mostra o erro no formulário).
 */
function usePendingSave(onSave: SaveBarProps["onSave"]) {
  const [pending, setPending] = useState(false);
  const save = () => {
    const result = onSave();
    if (!isThenable(result)) return;
    setPending(true);
    void Promise.resolve(result).finally(() => setPending(false));
  };
  return [pending, save] as const;
}

/**
 * Barra de salvar em pílula: indicador, texto e os botões Descartar e Salvar,
 * numa região nomeada que só existe com `dirty`. Fica `sticky` no contêiner
 * que rola (o `main` do `AppShell` ou o documento) e, no celular, acima da
 * `BottomNav` (a folga que o `main` reserva embaixo vale para ela). A `Page`
 * (`saveBar`) e o `FormBuilder` (`saveBar`) a montam; sozinha, ponha-a no fim
 * do conteúdo. Com um rascunho fora do formulário, o `useDraft` (de
 * `helpers`) dá o `dirty`, o `onDiscard` (`reset`) e a base depois de salvar
 * (`commit` com o que foi enviado).
 * `className`, `classNames`, `slots` e `placement` aceitam padrão pelo
 * `KitDefaults` (chave `SaveBar`).
 *
 * @example
 * <SaveBar
 *   dirty={dirty}
 *   onDiscard={reset}
 *   onSave={async () => {
 *     await save(draft);
 *     commit(draft);
 *   }}
 * />
 */
export function SaveBar(allProps: SaveBarProps) {
  const {
    dirty,
    onSave,
    onDiscard,
    saving: savingProp,
    placement = "bottom",
    className,
    classNames,
    slots,
    style,
    ...rest
  } = useKitDefaults("SaveBar", allProps);
  const { messages } = useKit();
  const [pending, save] = usePendingSave(onSave);
  if (typeof onDiscard !== "function") {
    warnOnce(
      "SaveBar: sem `onDiscard`, o Descartar não faz nada. Passe `onDiscard` (o antigo `onReset`), como `onDiscard={() => formRef.current?.reset()}`.",
    );
  }
  if (!dirty) return null;
  const saving = savingProp ?? pending;
  const vars = { saving };

  return (
    <div
      role="region"
      aria-label={messages.unsavedChangesLabel}
      {...rest}
      data-slot="save-bar"
      data-placement={placement}
      data-saving={saving || undefined}
      style={{ ...offsetStyles[placement], ...style }}
      className={cn(
        "motion-rise-in sticky z-10 flex max-w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-3xl border border-border bg-card py-2 ps-4 pe-2 text-card-foreground shadow-md",
        alignClasses[placement],
        className,
      )}
    >
      {renderSlot(slots?.indicator, vars, () => (
        <span
          aria-hidden
          data-slot="save-bar-indicator"
          className={cn(
            "size-2 shrink-0 rounded-full bg-state-warning-solid",
            classNames?.indicator,
          )}
        />
      ))}
      {renderSlot(slots?.text, vars, () => (
        // Sem espaço para o texto e os botões na mesma linha, os botões descem
        // (`flex-wrap`). O texto parte de uma base de 10rem e cresce: o
        // indicador fica ao lado da primeira linha, nunca órfão, e o texto
        // longo quebra dentro da própria coluna.
        <p
          data-slot="save-bar-text"
          className={cn("min-w-0 flex-1 basis-40 text-ui text-foreground", classNames?.text)}
        >
          {messages.unsavedChanges}
        </p>
      ))}
      <div
        data-slot="save-bar-actions"
        className={cn("ms-auto flex shrink-0 items-center gap-2", classNames?.actions)}
      >
        {renderSlot(slots?.discard, vars, () => (
          <Button
            variant="text"
            color="neutral"
            disabled={saving}
            onClick={onDiscard}
            className={classNames?.discard}
          >
            {messages.discard}
          </Button>
        ))}
        {renderSlot(slots?.save, vars, () => (
          <Button
            variant="flat"
            color="primary"
            loading={saving}
            onClick={save}
            className={classNames?.save}
          >
            {messages.save}
          </Button>
        ))}
      </div>
    </div>
  );
}
