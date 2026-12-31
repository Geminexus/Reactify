import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";

import type { CascadeOption, FieldOptionValue } from "../field-types";
import { optionKey, optionText } from "../field-options";
import {
  buildColumns,
  canExpand,
  childrenOf,
  foldText,
  needsLoad,
  pathKeyOf,
  type CascadeColumn,
  type CascadeLoader,
} from "./cascade-field-data";

// O estado e o teclado da árvore do campo de cascata: as colunas abertas, a
// opção em foco e os passos (focar, entrar, voltar, escolher). Interno.

/** Onde o foco está: a coluna (o nível) e a opção dela. */
export interface CascadeActive {
  level: number;
  key: string;
}

/** As opções abertas nível a nível (as colunas à vista) e o foco. */
interface TreeState {
  expanded: readonly string[];
  active: CascadeActive;
  /**
   * A pessoa já agiu na árvore: daí em diante o foco segue a opção ativa e a
   * coluna que aparece entra com o fade. Ao abrir, quem põe o foco é o painel
   * (`initialFocus`) e as colunas do caminho escolhido já vêm com ele.
   */
  moved: boolean;
}

/** Como o passo foi dado: pelo teclado ou pelo ponteiro. */
export type CascadeBy = "key" | "pointer";

// Entre duas teclas da busca por letra: depois disso, o texto recomeça.
const TYPEAHEAD_RESET_MS = 500;

export function sameActive(active: CascadeActive, level: number, key: string) {
  return active.level === level && active.key === key;
}

export interface CascadeTreeOptions {
  roots: readonly CascadeOption[];
  /** As chaves (`optionKey`) do caminho guardado, da raiz em diante. */
  chosenKeys: readonly string[];
  loader: CascadeLoader;
  changeOnSelect: boolean;
  /** No celular: uma coluna por vez. */
  single: boolean;
  /** Grava o caminho; `close` diz se o painel fecha junto. */
  onPick: (values: FieldOptionValue[], close: boolean) => void;
}

/** O que a árvore desenha e os passos que ela dá. */
export interface CascadeTreeModel {
  /** A caixa da árvore: é nela que o foco procura a opção ativa. */
  tree: RefObject<HTMLDivElement | null>;
  columns: readonly CascadeColumn[];
  /** A coluna da opção em foco (no celular, a única à vista). */
  column: CascadeColumn;
  activeOption: CascadeOption | undefined;
  active: CascadeActive;
  expanded: readonly string[];
  moved: boolean;
  pathKey: (at: CascadeColumn, option: CascadeOption) => string;
  focusOption: (at: CascadeColumn, option: CascadeOption) => void;
  enter: (at: CascadeColumn, option: CascadeOption, by: CascadeBy) => void;
  back: (at: CascadeColumn) => void;
  activate: (at: CascadeColumn, option: CascadeOption, by: CascadeBy) => void;
}

const pathKey = (at: CascadeColumn, option: CascadeOption) =>
  pathKeyOf([...at.path, optionKey(option.value)]);

function initialState(
  roots: readonly CascadeOption[],
  chosenKeys: readonly string[],
  loader: CascadeLoader,
  single: boolean,
): TreeState {
  const first = roots[0];
  const firstKey = first ? optionKey(first.value) : "";
  // Sem escolha, o foco entra na primeira opção; na tela larga, ela já mostra
  // a coluna dos filhos que tem à mão, como qualquer opção em foco.
  const firstOpen =
    !single && first !== undefined && childrenOf(first, pathKeyOf([firstKey]), loader).length > 0;
  return {
    expanded: chosenKeys.length > 0 ? chosenKeys : firstOpen ? [firstKey] : [],
    active: { level: Math.max(chosenKeys.length - 1, 0), key: chosenKeys.at(-1) ?? firstKey },
    moved: false,
  };
}

/**
 * O estado da árvore em colunas: quais níveis estão abertos, onde o foco está
 * e os passos. Na tela larga, a opção em foco abre a coluna dos filhos que já
 * tem à mão; no celular (`single`), só entrar na opção troca de coluna.
 */
export function useCascadeTree({
  roots,
  chosenKeys,
  loader,
  changeOnSelect,
  single,
  onPick,
}: CascadeTreeOptions): CascadeTreeModel {
  const [state, setState] = useState(() => initialState(roots, chosenKeys, loader, single));
  const tree = useRef<HTMLDivElement>(null);
  const columns = buildColumns(roots, state.expanded, loader);
  // A coluna e a opção em foco, mesmo que as opções tenham mudado por baixo.
  const column = columns[Math.min(state.active.level, columns.length - 1)] as CascadeColumn;
  const activeOption =
    column.options.find((option) => optionKey(option.value) === state.active.key) ??
    column.options[0];
  const active: CascadeActive = {
    level: column.level,
    key: activeOption ? optionKey(activeOption.value) : "",
  };

  // Depois de cada passo, o foco segue a opção ativa (a coluna nova já está no DOM).
  useEffect(() => {
    if (!state.moved) return;
    const items = tree.current?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [];
    for (const item of items) {
      if (item.dataset.level === String(active.level) && item.dataset.key === active.key) {
        item.focus();
        return;
      }
    }
  }, [active.level, active.key, state.moved]);

  /** Leva o foco à opção; na tela larga, a coluna dos filhos à mão abre junto. */
  const focusOption = (at: CascadeColumn, option: CascadeOption) => {
    const key = optionKey(option.value);
    setState((previous) => ({
      moved: true,
      active: { level: at.level, key },
      expanded: single
        ? previous.expanded
        : childrenOf(option, pathKey(at, option), loader).length > 0
          ? [...at.path, key]
          : at.path,
    }));
  };

  /**
   * Abre o nível da opção, buscando os filhos antes se for preciso. Pelo
   * teclado e no celular, o foco entra no primeiro filho; no clique da tela
   * larga, a coluna abre ao lado e o foco fica na opção clicada.
   */
  const enter = (at: CascadeColumn, option: CascadeOption, by: CascadeBy) => {
    if (option.disabled) return;
    const key = optionKey(option.value);
    const into = by === "key" || single;
    const open = (children: readonly CascadeOption[], onlyIfStillHere: boolean) => {
      const first = children[0];
      if (!first) return;
      setState((previous) =>
        onlyIfStillHere && !sameActive(previous.active, at.level, key)
          ? previous
          : {
              moved: true,
              expanded: [...at.path, key],
              active: into
                ? { level: at.level + 1, key: optionKey(first.value) }
                : { level: at.level, key },
            },
      );
    };
    const children = childrenOf(option, pathKey(at, option), loader);
    if (children.length > 0) open(children, false);
    else if (needsLoad(option, pathKey(at, option), loader)) {
      // Chegando os filhos, o nível só abre se a pessoa ainda está na opção.
      loader.load(option, pathKey(at, option), (loaded) => open(loaded, true));
    }
  };

  /** Volta à opção de onde a coluna saiu. */
  const back = (at: CascadeColumn) => {
    const parentKey = at.path.at(-1);
    if (parentKey === undefined) return;
    setState({ moved: true, expanded: at.path, active: { level: at.level - 1, key: parentKey } });
  };

  const pick = (at: CascadeColumn, option: CascadeOption, close: boolean) => {
    const parents = columns.slice(1, at.level + 1).map((item) => item.parent as CascadeOption);
    onPick([...parents.map((parent) => parent.value), option.value], close);
  };

  /** Enter, espaço ou clique: a folha grava e fecha; quem tem filhos, entra. */
  const activate = (at: CascadeColumn, option: CascadeOption, by: CascadeBy) => {
    if (option.disabled) return;
    if (!canExpand(option, pathKey(at, option), loader)) {
      pick(at, option, true);
      return;
    }
    // Com `changeOnSelect`, o nível intermediário já grava: o clique segue
    // aberto, para descer mais; a tecla grava e fecha.
    if (changeOnSelect) pick(at, option, by === "key");
    if (!changeOnSelect || by === "pointer") enter(at, option, by);
  };

  return {
    tree,
    columns,
    column,
    activeOption,
    active,
    expanded: state.expanded,
    moved: state.moved,
    pathKey,
    focusOption,
    enter,
    back,
    activate,
  };
}

/**
 * O teclado da árvore (padrão ARIA de árvore, em colunas): as setas para cima
 * e para baixo andam na coluna, a da direita entra no nível (a da esquerda,
 * em RTL), a da esquerda volta, Enter e espaço escolhem, Home e End vão às
 * pontas e digitar salta para a opção que começa com o texto, sem caixa nem
 * acento.
 */
export function useCascadeKeyboard(model: CascadeTreeModel, where: string) {
  const typed = useRef({ text: "", at: 0 });
  const { column, active, activeOption, focusOption, enter, back, activate } = model;

  /** A opção da coluna que começa com o texto digitado, a partir da atual. */
  const typeahead = (char: string) => {
    const now = Date.now();
    const text = now - typed.current.at > TYPEAHEAD_RESET_MS ? char : typed.current.text + char;
    typed.current = { text, at: now };
    const needle = foldText(text);
    const index = column.options.findIndex((option) => optionKey(option.value) === active.key);
    // Uma letra só percorre as opções que começam com ela; mais de uma refina a partir da atual.
    const start = text.length === 1 ? index + 1 : Math.max(index, 0);
    const ordered = [...column.options.slice(start), ...column.options.slice(0, start)];
    const match = ordered.find((option) => foldText(optionText(option, where)).startsWith(needle));
    if (match) focusOption(column, match);
  };

  return (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || !activeOption) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const index = column.options.indexOf(activeOption);
    const last = column.options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(index + 1, last),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: last,
    };
    const target = moves[event.key];
    if (target !== undefined) {
      event.preventDefault();
      focusOption(column, column.options[target] as CascadeOption);
    } else if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
      event.preventDefault();
      enter(column, activeOption, "key");
    } else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
      event.preventDefault();
      back(column);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activate(column, activeOption, "key");
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      typeahead(event.key);
    }
  };
}
