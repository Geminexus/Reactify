// Ponto de entrada do pacote (`@geminexus/reactify`): os componentes, os
// helpers, os módulos de setup de `lib` e os tipos do vocabulário. Os
// subcaminhos seguem valendo e importam o mesmo módulo.
//
// Fora daqui, de propósito: os primitivos (dividem nomes com os componentes,
// como `Button` e `Dialog`; ficam em `@geminexus/reactify/primitives`), os
// blocos de `storybook/*` (dependem dos peers opcionais) e o CSS.
//
// Nome repetido entre dois `export *` é erro de tipo (TS2308) e reprova o
// `make code:typecheck`. Conflito real se resolve com reexport nomeado e uma
// linha de comentário, nunca renomeando a API.

// Ações
export * from "./components/actions/button/button";
export * from "./components/actions/action-menu/action-menu";
export * from "./components/actions/action-bar/action-bar";
export * from "./components/actions/context-menu/context-menu";
export * from "./components/actions/button-toggle/button-toggle";

// Conteúdo
export * from "./components/content/card/card";
export * from "./components/content/chip/chip";
export * from "./components/content/chip/chip-group";
export * from "./components/content/code-block/code-block";
export * from "./components/content/markdown/markdown";
export * from "./components/content/truncated-text/truncated-text";

// Dados
export * from "./components/data/data-table/data-table";
export * from "./components/data/data-table/columns";
export * from "./components/data/table-filters";
export * from "./components/data/list/list";
export * from "./components/data/list/list-item";
export * from "./components/data/metric/metric";

// Retorno
export * from "./components/feedback/alert/alert";
export * from "./components/feedback/confirm-dialog/confirm-dialog";
export * from "./components/feedback/progress/progress";
export * from "./components/feedback/query-state/query-state";
export * from "./components/feedback/save-bar/save-bar";
export * from "./components/feedback/skeleton/skeleton";
export * from "./components/feedback/toast/toast";

// Formulário
export * from "./components/form/form-builder";
export * from "./components/form/form-dialog";
export * from "./components/form/form-submit-error";
export * from "./components/form/form-sections";
export * from "./components/form/field-types";
export * from "./components/form/fields/text-field";
export * from "./components/form/fields/textarea-field";
export * from "./components/form/fields/number-field";
export * from "./components/form/fields/currency-field";
export * from "./components/form/fields/secret-field";
export * from "./components/form/fields/otp-field";
export * from "./components/form/fields/date-field";
export * from "./components/form/fields/select-field";
export * from "./components/form/fields/autocomplete-field";
export * from "./components/form/fields/radio-field";
export * from "./components/form/fields/checkbox-field";
export * from "./components/form/fields/switch-field";
export * from "./components/form/fields/slider-field";
export * from "./components/form/fields/file-field";

// Navegação
export * from "./components/navigation/breadcrumbs/breadcrumbs";
export * from "./components/navigation/command-palette/command-palette";
export * from "./components/navigation/pagination/pagination";
export * from "./components/navigation/stepper/stepper";
export * from "./components/navigation/tabs/tabs";

// Sobreposição
export * from "./components/overlay/dialog/dialog";
export * from "./components/overlay/dialog/confirmation";
export * from "./components/overlay/popover/popover";
export * from "./components/overlay/tooltip/tooltip";

// Casca
export * from "./components/shell/app-shell/app-shell";
export * from "./components/shell/app-shell/app-shell-context";
export * from "./components/shell/app-bar/app-bar";
export * from "./components/shell/drawer/drawer";
export * from "./components/shell/bottom-nav/bottom-nav";
export * from "./components/shell/nav/nav";
export * from "./components/shell/nav/nav-list";
export * from "./components/shell/nav/nav-badge";
export * from "./components/shell/page/page";
export * from "./components/shell/page/page-header";
export * from "./components/shell/row/row";
export * from "./components/shell/split-layout/split-layout";
export * from "./components/shell/stack/stack";

// Conflitos de nome entre módulos: o reexport nomeado decide qual vale na raiz.
// `disabledReason` da ação (o da navegação segue em `shell/nav/nav`).
export { disabledReason } from "./components/actions/action-menu/action-menu";
// `ColSpan` da grade `Row`/`Col` (o do formulário, só 1 a 12, segue em `form/field-types`).
export type { ColSpan } from "./components/shell/row/row";

// Utilitários públicos
export * from "./helpers";

// Setup
export * from "./lib/kit-provider";
export * from "./lib/kit-defaults";
export * from "./lib/theme";
export * from "./lib/messages";
export * from "./lib/messages/en-US";
export * from "./lib/icons";
export * from "./lib/customization";
export * from "./lib/data-state";
export * from "./lib/highlighter";

// Vocabulário de props
export type {
  KitColor,
  KitTone,
  KitVariant,
  KitDensity,
  KitRounded,
} from "./foundations/vocabulary";
