import { createContext, useContext, useMemo, type ReactNode } from "react";

import type { KitDensity, KitRounded, KitVariant } from "../foundations/vocabulary";
import type { ActionBarProps } from "../components/actions/action-bar/action-bar";
import type { ActionMenuProps } from "../components/actions/action-menu/action-menu";
import type { ButtonProps } from "../components/actions/button/button";
import type { CardProps } from "../components/content/card/card";
import type { ChipProps } from "../components/content/chip/chip";
import type { DataTableProps } from "../components/data/data-table/data-table";
import type { ListItemProps } from "../components/data/list/list-item";
import type { StatusBadgeProps } from "../components/data/status-badge/status-badge";
import type { AlertProps } from "../components/feedback/alert/alert";
import type { ProgressProps } from "../components/feedback/progress/progress";
import type { SkeletonProps } from "../components/feedback/skeleton/skeleton";
import type { FieldBoxStyle } from "../components/form/field-types";
import type { StepperProps } from "../components/navigation/stepper/stepper";
import type { TabsProps } from "../components/navigation/tabs/tabs";
import type { SectionProps } from "../components/shell/section/section";

/**
 * Props do vocabulário que valem para todo componente que as aceita com o
 * tipo comum (a chave `global`). `color` fica de fora de propósito: a cor diz
 * o papel (D2), e um papel único para o app inteiro pintaria avisos,
 * progresso e estados com a mesma cor. Cor padrão vai por componente
 * (`Button: { color: "primary" }`).
 */
export interface VocabularyDefaults {
  variant: KitVariant;
  density: KitDensity;
  rounded: KitRounded;
}

type SkeletonTableProps = Extract<SkeletonProps, { preset: "table" }>;

/**
 * As props de vocabulário de cada componente do kit que aceita padrões: só
 * as que o componente tem, com o tipo dele (`Card.variant` é `CardVariant`,
 * não o `KitVariant` do Button). `Field` vale para a moldura de todos os
 * campos de texto (`FieldBox`): texto, área de texto, número, moeda, código,
 * select, autocomplete, data e segredo.
 */
export interface KitComponentDefaults {
  ActionBar: Pick<ActionBarProps, "variant">;
  ActionMenu: Pick<ActionMenuProps, "rounded">;
  Alert: Pick<AlertProps, "variant" | "color">;
  Button: Pick<ButtonProps, "variant" | "color" | "rounded">;
  Card: Pick<CardProps, "variant" | "density">;
  Chip: Pick<ChipProps, "variant" | "color" | "density">;
  DataTable: Pick<DataTableProps<never>, "density">;
  Field: Pick<FieldBoxStyle, "variant" | "density" | "rounded">;
  ListItem: Pick<ListItemProps, "density">;
  Progress: Pick<ProgressProps, "variant" | "color">;
  Section: Pick<SectionProps, "variant">;
  Skeleton: Pick<SkeletonTableProps, "density">;
  StatusBadge: Pick<StatusBadgeProps, "variant" | "density">;
  Stepper: Pick<StepperProps, "variant">;
  Tabs: Pick<TabsProps, "variant">;
}

export type KitComponentName = keyof KitComponentDefaults;

/**
 * Padrões de props do kit: `global` para o vocabulário comum e uma chave por
 * componente. Chave de componente desconhecida ou prop fora do vocabulário
 * dele não compila.
 *
 * Precedência, da que vence para a que perde: a prop escrita no uso; o
 * `KitDefaults` mais interno; os externos; os `defaults` do `KitProvider`; o
 * padrão do próprio componente. Em cada nível, a chave do componente vence a
 * `global`. Valor `undefined` (na prop ou aqui) conta como não passado.
 */
export type KitDefaults = {
  global?: Partial<VocabularyDefaults>;
} & {
  [C in KitComponentName]?: Partial<KitComponentDefaults[C]>;
};

// A chave `global` só alcança a prop do componente cujo tipo aceita o valor
// comum inteiro: `global.variant` (`KitVariant`) vale para Button, Chip e
// StatusBadge, não para o Card (`CardVariant`) nem para as Tabs.
type GlobalKey<C extends KitComponentName> = {
  [K in keyof VocabularyDefaults]: K extends keyof KitComponentDefaults[C]
    ? VocabularyDefaults[K] extends NonNullable<KitComponentDefaults[C][K]>
      ? K
      : never
    : never;
}[keyof VocabularyDefaults];

// O contrato em tempo de execução: cada prop de vocabulário de cada
// componente, e se a `global` a alcança. O tipo obriga a listar toda prop de
// `KitComponentDefaults` e a marcar `true` exatamente as que `GlobalKey` deixa.
type VocabularyKeys = {
  [C in KitComponentName]: {
    [K in keyof KitComponentDefaults[C]]-?: K extends GlobalKey<C> ? true : false;
  };
};

const vocabularyKeys: VocabularyKeys = {
  ActionBar: { variant: false },
  ActionMenu: { rounded: true },
  Alert: { variant: false, color: false },
  Button: { variant: true, color: false, rounded: true },
  Card: { variant: false, density: true },
  Chip: { variant: true, color: false, density: true },
  DataTable: { density: true },
  Field: { variant: false, density: true, rounded: true },
  ListItem: { density: true },
  Progress: { variant: false, color: false },
  Section: { variant: false },
  Skeleton: { density: true },
  StatusBadge: { variant: true, density: true },
  Stepper: { variant: false },
  Tabs: { variant: false },
};

// Do nível mais externo (os `defaults` do `KitProvider`) ao mais interno.
const KitDefaultsContext = createContext<readonly KitDefaults[]>([]);

export interface KitDefaultsProps {
  /**
   * Padrões desta subárvore, por cima dos de fora (ver `KitDefaults`, o tipo).
   * Passe um objeto estável (constante de módulo ou `useMemo`): um objeto
   * novo a cada render redesenha todo componente da subárvore que lê padrões.
   */
  value: KitDefaults;
  children: ReactNode;
}

/**
 * Padrões de props para uma subárvore: uma seção de botões tonais, um
 * formulário todo compacto. Aninha: cada `KitDefaults` vale por cima do de
 * fora, prop a prop (`global` com `global`, `Button` com `Button`); o que ele
 * não diz continua vindo de fora.
 */
export function KitDefaults({ value, children }: KitDefaultsProps) {
  const parent = useContext(KitDefaultsContext);
  const levels = useMemo(() => [...parent, value], [parent, value]);
  return <KitDefaultsContext.Provider value={levels}>{children}</KitDefaultsContext.Provider>;
}

/**
 * As props do componente com os padrões em vigor nas que não vieram: a prop
 * ausente (ou `undefined`) recebe o valor do `KitDefaults` mais interno que o
 * defina, e assim para fora até os `defaults` do `KitProvider`; em cada
 * nível, a chave do componente antes da `global`. O que nenhum nível define
 * fica `undefined`, e o componente aplica o próprio padrão.
 *
 * Só as props de vocabulário do componente são preenchidas; o resto passa
 * como veio. As props precisam aceitar os tipos de `KitComponentDefaults[C]`:
 * componente cujas props divergem do tipo da chave não compila.
 */
export function useKitDefaults<
  C extends KitComponentName,
  P extends Partial<KitComponentDefaults[C]>,
>(component: C, props: P): P {
  const levels = useContext(KitDefaultsContext);
  if (levels.length === 0) return props;
  const keys: Record<string, boolean> = vocabularyKeys[component];
  const given = props as Record<string, unknown>;
  const resolved: Record<string, unknown> = { ...given };
  for (const key of Object.keys(keys)) {
    if (given[key] !== undefined) continue;
    const value = defaultFor(levels, component, key, keys[key]);
    if (value !== undefined) resolved[key] = value;
  }
  // Só chaves de `KitComponentDefaults[C]` foram preenchidas, com valores
  // desse tipo, e a restrição de `P` garante que as props os aceitam.
  return resolved as P;
}

// Do nível mais interno para fora; em cada nível, componente e depois global.
function defaultFor(
  levels: readonly KitDefaults[],
  component: KitComponentName,
  key: string,
  acceptsGlobal: boolean,
): unknown {
  for (let index = levels.length - 1; index >= 0; index--) {
    const level = levels[index];
    const own = (level[component] as Record<string, unknown> | undefined)?.[key];
    if (own !== undefined) return own;
    if (!acceptsGlobal) continue;
    const shared = (level.global as Record<string, unknown> | undefined)?.[key];
    if (shared !== undefined) return shared;
  }
  return undefined;
}
