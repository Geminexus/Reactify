import type { HideValue } from "./responsive-classes";
import type {
  VocabularyDefaults,
  KitComponentDefaults,
  KitComponentName,
  CustomizationKey,
} from "./kit-defaults-types";

// As props comuns das peças e as regras da `global` (o contrato em tempo de
// execução) do `KitDefaults`. As chaves de cada peça moram em
// `kit-defaults-types.ts`; o tipo `KitDefaults`, no `kit-defaults.tsx`.

/**
 * As props que toda peça visível do kit aceita. O `hide` vale também como
 * padrão na chave do componente (`Button: { hide: "mobile" }`), com a
 * precedência das props de valor; não vale na `global`.
 */
export interface KitCommonProps {
  /**
   * Quando esconder a peça, só por CSS (segura na pré-renderização): `true`
   * sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima;
   * `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto
   * por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a
   * peça fica com o display dela. Num cartão ou diálogo com
   * `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver
   * `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera
   * `console.error` em dev e não esconde. É só visual: o campo escondido
   * segue validando no formulário; para tirá-lo, não o renderize.
   */
  hide?: HideValue;
}

/**
 * As props das peças que são contêiner de breakpoint (os painéis do
 * `SplitLayout` e `Drawer`): o conteúdo delas segue a largura da peça, não a
 * da tela. O `Card` e o `Dialog` aceitam os mesmos dois valores, mas são
 * contêiner só por opt-in (padrão da tela ou do escopo de fora).
 */
export interface ContainerScopeProps {
  /**
   * De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint).
   * `"container"` (o padrão aqui) é a largura desta peça: o elemento ganha
   * `@container`, e as variantes `@kit-md:` do conteúdo a consultam;
   * `"screen"` faz o conteúdo seguir a tela, como fora dela. O `mobile` segue
   * sempre a tela. O `hide` da própria peça segue o escopo de fora.
   */
  breakpointsOf?: "screen" | "container";
}

/**
 * As chaves de `KitComponentDefaults` sem `hide`: as que não são peça visível
 * (`Collection`, a moldura `Field` e as partes dos campos, que leem só
 * `classNames`) e as de portal, cujo `className` vai à caixa flutuante (esconder
 * a caixa deixaria o fundo e o foco preso sem ela).
 */
export type KitComponentWithoutHide =
  | "AutocompleteField"
  | "CheckboxField"
  | "Collection"
  | "CommandPalette"
  | "Confirmation"
  | "DateField"
  | "DateTimeField"
  | "Dialog"
  | "Field"
  | "FileField"
  | "FormDialog"
  | "Haptics"
  | "OtpField"
  | "Popover"
  | "RadioField"
  | "SearchField"
  | "CascadeField"
  | "SelectField"
  | "SliderField"
  | "SwitchField"
  | "TagsField"
  | "ColorField"
  | "TimeField"
  | "MonthField"
  | "YearField"
  | "WeekField"
  | "Timing"
  | "Toast"
  | "Tooltip";

// O que a `global` pode dar à prop `K` do componente `C`: os valores do
// vocabulário comum que o tipo da prop também aceita.
export type GlobalSubset<C extends KitComponentName, K extends keyof VocabularyDefaults> = Extract<
  VocabularyDefaults[K],
  NonNullable<KitComponentDefaults[C][K & keyof KitComponentDefaults[C]]>
>;

// A regra da `global` para uma prop de valor: `true` quando o tipo comum
// inteiro cabe na prop (`global.variant` vale para o Button), ou `false` para
// deixar a peça fora da global mesmo assim (o `rounded` do Avatar); a lista dos
// valores aceitos quando só um subconjunto cabe (o Card não tem `text`, o campo
// só tem `outlined` e `solo`; `false` deixa a peça fora da global); `false` quando nenhum
// valor comum cabe ou a prop não é do vocabulário. O tipo obriga a lista a ser
// subconjunto do vocabulário comum e do tipo da prop.
export type GlobalRule<C extends KitComponentName, K> = K extends keyof VocabularyDefaults
  ? VocabularyDefaults[K] extends NonNullable<
      KitComponentDefaults[C][K & keyof KitComponentDefaults[C]]
    >
    ? boolean
    : [GlobalSubset<C, K>] extends [never]
      ? false
      : false | readonly GlobalSubset<C, K>[]
  : false;

// O contrato em tempo de execução: cada prop de valor (vocabulário e
// configuráveis) de cada componente, e como a `global` a alcança (ver
// `GlobalRule`). O tipo obriga a listar toda prop de `KitComponentDefaults`
// fora das chaves de customização; a configurável fora do vocabulário fica
// `false`.
export type ValueKeys = {
  [C in KitComponentName]: {
    [K in Exclude<keyof KitComponentDefaults[C], CustomizationKey>]-?: GlobalRule<C, K>;
  };
};

// A regra da `global` para uma prop, como o laço a lê.
export type GlobalAccess = boolean | readonly unknown[];
