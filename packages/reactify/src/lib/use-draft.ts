import { useCallback, useMemo, useState } from "react";

import { deepEqual } from "./deep-equal";

/** O rascunho de um valor salvo, com o que a barra de salvar precisa. */
export interface Draft<T> {
  /** O valor em edição. */
  draft: T;
  /** Troca o rascunho; aceita a forma `(anterior) => próximo`, como o `useState`. */
  setDraft: (next: T | ((prev: T) => T)) => void;
  /** O rascunho difere da base (pela igualdade das opções). */
  dirty: boolean;
  /** Descarta a edição: o rascunho volta à base. */
  reset: () => void;
  /**
   * Depois de salvar, a base passa a ser `saved`: passe o que foi enviado (o
   * `draft` do clique), como o `FormBuilder` faz. O rascunho fica como está:
   * a edição feita durante o envio segue pendente (`dirty`). Sem argumento,
   * vale o rascunho do momento da chamada, que inclui essa edição não
   * enviada. Se `saved` difere do rascunho (um campo que o servidor
   * acrescenta, como `updatedAt`), o `dirty` continua `true`: o que o
   * servidor devolveu entra pelo `value` (o refetch), não aqui.
   */
  commit: (saved?: T) => void;
}

export interface DraftOptions<T> {
  /**
   * Quando dois valores são iguais (para o `dirty` e para o `value` novo).
   * Padrão: igualdade profunda de objetos literais e listas, com `Date` pelo
   * instante; o resto (`Set`, `Map`, `File`, instância de classe) pela
   * identidade. Valor com um desses criado no render (`new Set(tags)`) é
   * outro a cada render e entra em laço ("Too many re-renders"): passe uma
   * referência estável (`useMemo`, o dado da query) ou um `isEqual` próprio.
   */
  isEqual?: (a: T, b: T) => boolean;
}

interface DraftState<T> {
  /** O último `value` recebido, para notar quando ele muda. */
  seen: T;
  base: T;
  draft: T;
}

/**
 * Rascunho de um valor salvo, para editar fora do `FormBuilder` (preferências,
 * uma lista que se reordena, um painel de filtros) com a `SaveBar`. `value` é
 * a base salva; `dirty` diz se o rascunho difere dela.
 *
 * Um `value` novo (diferente pela igualdade) vira a base. O rascunho o segue
 * quando não há alteração pendente; com alteração pendente, a edição fica. Um
 * refetch que traz o mesmo conteúdo em objetos novos (a mesma data noutro
 * `Date`) não muda nada.
 *
 * `Set`, `Map` ou instância de classe criados no render (`new Set(tags)`)
 * entram em laço, porque a igualdade padrão os compara pela identidade: passe
 * um valor estável (`useMemo`, o dado da query) ou um `isEqual` próprio.
 *
 * Depois de salvar, `commit(draft)` com o `draft` do clique: a base passa a
 * ser o que foi enviado, e a edição feita durante o envio segue pendente.
 *
 * @example
 * const { draft, setDraft, dirty, reset, commit } = useDraft(preferences);
 * <SaveBar
 *   dirty={dirty}
 *   onDiscard={reset}
 *   onSave={async () => {
 *     await save(draft);
 *     commit(draft);
 *   }}
 * />
 */
export function useDraft<T>(value: T, options?: DraftOptions<T>): Draft<T> {
  const isEqual = options?.isEqual ?? deepEqual;
  const [state, setState] = useState<DraftState<T>>(() => ({
    seen: value,
    base: value,
    draft: value,
  }));

  // O `value` novo entra já neste render (sem um efeito e um quadro com a base velha).
  let current = state;
  if (!isEqual(state.seen, value)) {
    const pending = !isEqual(state.draft, state.base);
    current = { seen: value, base: value, draft: pending ? state.draft : value };
    setState(current);
  }

  const setDraft = useCallback((next: T | ((prev: T) => T)) => {
    setState((prev) => ({
      ...prev,
      draft: typeof next === "function" ? (next as (prev: T) => T)(prev.draft) : next,
    }));
  }, []);
  const reset = useCallback(() => setState((prev) => ({ ...prev, draft: prev.base })), []);
  const commit = useCallback((saved?: T) => {
    setState((prev) => ({ ...prev, base: saved === undefined ? prev.draft : saved }));
  }, []);

  const dirty = !isEqual(current.draft, current.base);
  return useMemo(
    () => ({ draft: current.draft, setDraft, dirty, reset, commit }),
    [current.draft, setDraft, dirty, reset, commit],
  );
}
