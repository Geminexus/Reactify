import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";

import { Button } from "../../actions/button/button";
import {
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { isThenable } from "../../../lib/is-thenable";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useAnnounce } from "../../../lib/announcer";
import { useUnsavedChanges } from "../../../lib/use-unsaved-changes";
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
  {
    part: "root",
    attr: "data-saved",
    when: "Sem alteração pendente: logo depois de salvar, ou sempre com `persistent`.",
  },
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

/** O que cada slot da SaveBar recebe. */
export interface SaveBarSlotVars {
  /** Gravando. */
  saving: boolean;
  /** Sem alteração pendente (a confirmação depois de salvar, ou o repouso do `persistent`). */
  saved: boolean;
}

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
  /**
   * Fica à vista também sem alteração pendente, com "Alterações salvas" e os
   * botões desabilitados: a pessoa vê o estado o tempo todo (editor,
   * configurações). Sem ela, a barra só existe com `dirty` e, depois de um
   * salvar que deu certo, confirma "Alterações salvas" por `Timing.success`
   * (padrão 2000 ms) antes de sair. Padrão: `false`.
   */
  persistent?: boolean;
  /**
   * Com `dirty`, o navegador pergunta antes de fechar ou recarregar a aba
   * (o `useUnsavedChanges`). `false` desliga. Padrão: `true`.
   */
  warnOnUnload?: boolean;
  /** Classes por parte (`saveBarParts`); somam às do kit. */
  classNames?: ClassNames<SaveBarPart>;
  /**
   * Conteúdo das partes. Cada slot recebe `{ saving, saved }` e o padrão
   * (`renderDefault`); `actions` não tem slot: troque `discard` e `save`.
   * Sem alteração pendente (`saved`), só o slot em função é chamado; o nó
   * fixo vale para o aviso de pendência.
   */
  slots?: Slots<{
    indicator: SaveBarSlotVars;
    text: SaveBarSlotVars;
    discard: SaveBarSlotVars;
    save: SaveBarSlotVars;
  }>;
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
const DEFAULT_SUCCESS_MS = 2000;
// Quanto depois do fim da gravação o `dirty` ainda pode cair e contar como
// "salvou": o `commit` do rascunho e o `reset` do formulário chegam um render
// ou dois depois de a `Promise` terminar.
const SAVED_GRACE_MS = 1000;

/**
 * A confirmação depois de salvar: liga quando a gravação termina e o `dirty`
 * cai (a falha deixa o `dirty` e não confirma nada), anuncia ao leitor de
 * tela e desliga sozinha em `Timing.success`; uma alteração nova a tira na
 * hora. Descartar não passa por gravação e não confirma.
 */
function useJustSaved(dirty: boolean, saving: boolean, message: string): boolean {
  const successMs = useKitDefaults("Timing", { success: undefined }).success ?? DEFAULT_SUCCESS_MS;
  const announce = useAnnounce();
  const [shown, setShown] = useState(false);
  const wasSaving = useRef(false);
  const endedAt = useRef(0);
  useEffect(() => {
    if (saving) {
      wasSaving.current = true;
      return;
    }
    if (wasSaving.current) {
      wasSaving.current = false;
      endedAt.current = Date.now();
    }
    if (dirty) {
      setShown(false);
      return;
    }
    if (Date.now() - endedAt.current > SAVED_GRACE_MS) return;
    endedAt.current = 0;
    setShown(true);
    announce(message);
  }, [saving, dirty, announce, message]);
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(false), successMs);
    return () => clearTimeout(timer);
  }, [shown, successMs]);
  return shown && !dirty;
}

export function SaveBar(allProps: SaveBarProps) {
  const {
    dirty,
    onSave,
    onDiscard,
    saving: savingProp,
    placement = "bottom",
    persistent = false,
    warnOnUnload = true,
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
  const saving = savingProp ?? pending;
  useUnsavedChanges(dirty, { warnOnUnload });
  const justSaved = useJustSaved(dirty, saving, messages.changesSaved);
  if (!dirty && !persistent && !justSaved) return null;
  const saved = !dirty;
  const vars: SaveBarSlotVars = { saving, saved };
  // Sem alteração pendente, só o slot em função vale (ele recebe `saved` e
  // decide): o nó fixo foi escrito para o aviso de pendência e não serve à
  // confirmação.
  const slotOf = <S,>(slot: S): S | undefined =>
    saved && typeof slot !== "function" ? undefined : slot;

  return (
    <div
      role="region"
      aria-label={saved ? messages.changesSaved : messages.unsavedChangesLabel}
      {...rest}
      data-slot="save-bar"
      data-placement={placement}
      data-saving={saving || undefined}
      data-saved={saved || undefined}
      style={{ ...offsetStyles[placement], ...style }}
      className={cn(
        "motion-rise-in sticky z-10 flex max-w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-3xl border border-border bg-card py-2 ps-4 pe-2 text-card-foreground shadow-md",
        // Só a confirmação, sem botões: o respiro dos dois lados fica igual.
        saved && !persistent && "min-h-13 pe-4",
        alignClasses[placement],
        className,
      )}
    >
      {renderSlot(slotOf(slots?.indicator), vars, () =>
        saved ? (
          // Salvo: o ✓ no tom de sucesso no lugar do ponto de aviso (a cor
          // nunca é a única pista).
          <span
            aria-hidden
            data-slot="save-bar-indicator"
            className={cn(
              "flex shrink-0 text-state-success-foreground [&_svg]:size-4",
              classNames?.indicator,
            )}
          >
            <KitIcon name="check" />
          </span>
        ) : (
          <span
            aria-hidden
            data-slot="save-bar-indicator"
            className={cn(
              "size-2 shrink-0 rounded-full bg-state-warning-solid",
              classNames?.indicator,
            )}
          />
        ),
      )}
      {renderSlot(slotOf(slots?.text), vars, () => (
        // Sem espaço para o texto e os botões na mesma linha, os botões descem
        // (`flex-wrap`). O texto parte de uma base de 10rem e cresce: o
        // indicador fica ao lado da primeira linha, nunca órfão, e o texto
        // longo quebra dentro da própria coluna.
        <p
          data-slot="save-bar-text"
          className={cn(
            "min-w-0 flex-1 text-ui text-foreground",
            // A confirmação é curta: sem a base de 10rem, cabe ao lado dos botões.
            saved ? "basis-auto" : "basis-40",
            classNames?.text,
          )}
        >
          {saved ? messages.changesSaved : messages.unsavedChanges}
        </p>
      ))}
      {(dirty || persistent) && (
        <div
          data-slot="save-bar-actions"
          className={cn("ms-auto flex shrink-0 items-center gap-2", classNames?.actions)}
        >
          {renderSlot(slotOf(slots?.discard), vars, () => (
            <Button
              variant="text"
              color="neutral"
              disabled={saving || saved}
              onClick={onDiscard}
              className={classNames?.discard}
            >
              {messages.discard}
            </Button>
          ))}
          {renderSlot(slotOf(slots?.save), vars, () => (
            <Button
              variant="flat"
              color="primary"
              loading={saving}
              disabled={saved}
              onClick={save}
              className={classNames?.save}
            >
              {messages.save}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
