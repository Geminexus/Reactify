import { actionBarParts } from "../components/actions/action-bar/action-bar";
import { actionMenuParts } from "../components/actions/action-menu/action-menu";
import { buttonParts } from "../components/actions/button/button";
import { buttonToggleParts } from "../components/actions/button-toggle/button-toggle";
import { contextMenuParts } from "../components/actions/context-menu/context-menu";
import { cardParts } from "../components/content/card/card";
import { chipParts } from "../components/content/chip/chip";
import { chipGroupParts } from "../components/content/chip/chip-group";
import { codeBlockParts } from "../components/content/code-block/code-block";
import { markdownParts } from "../components/content/markdown/markdown";
import { truncatedTextParts } from "../components/content/truncated-text/truncated-text";
import { dataTableParts } from "../components/data/data-table/data-table";
import { listParts } from "../components/data/list/list";
import { listItemParts } from "../components/data/list/list-item";
import { metricParts } from "../components/data/metric/metric";
import { tableFiltersParts } from "../components/data/table-filters";
import { alertParts } from "../components/feedback/alert/alert";
import { progressParts } from "../components/feedback/progress/progress";
import { queryStateParts } from "../components/feedback/query-state/query-state";
import { saveBarParts } from "../components/feedback/save-bar/save-bar";
import { skeletonParts } from "../components/feedback/skeleton/skeleton";
import { toastParts } from "../components/feedback/toast/toast";
import {
  autocompleteFieldParts,
  checkboxFieldParts,
  dateFieldParts,
  fieldParts,
  fileFieldParts,
  otpFieldParts,
  radioFieldParts,
  selectFieldParts,
  sliderFieldParts,
  switchFieldParts,
} from "../components/form/field-types";
import { formBuilderParts } from "../components/form/form-builder";
import { breadcrumbsParts } from "../components/navigation/breadcrumbs/breadcrumbs";
import { commandPaletteParts } from "../components/navigation/command-palette/command-palette";
import { paginationParts } from "../components/navigation/pagination/pagination";
import { stepperParts } from "../components/navigation/stepper/stepper";
import { tabsParts } from "../components/navigation/tabs/tabs";
import { confirmationParts } from "../components/overlay/dialog/confirmation";
import { dialogParts } from "../components/overlay/dialog/dialog";
import { popoverParts } from "../components/overlay/popover/popover";
import { tooltipParts } from "../components/overlay/tooltip/tooltip";
import { appBarParts } from "../components/shell/app-bar/app-bar";
import { appShellParts } from "../components/shell/app-shell/app-shell";
import { bottomNavParts } from "../components/shell/bottom-nav/bottom-nav";
import { drawerParts } from "../components/shell/drawer/drawer";
import { pageParts } from "../components/shell/page/page";
import { navListParts } from "../components/shell/nav/nav-list";
import { splitLayoutParts } from "../components/shell/split-layout/split-layout";
import type { KitComponentDefaults, KitComponentName } from "../lib/kit-defaults";

type Defaults<K extends KitComponentName> = KitComponentDefaults[K];

// As partes que a chave aceita em `classNames`, tiradas do tipo dos padrões.
type PartOf<K extends KitComponentName> = "classNames" extends keyof Defaults<K>
  ? keyof NonNullable<Defaults<K>["classNames" & keyof Defaults<K>]>
  : never;

/**
 * Uma linha da tabela. O tipo amarra cada campo a `KitComponentDefaults`:
 * `parts` só aceita partes da chave (e `null` quando ela não tem
 * `classNames`), e `root`/`slots` são `true` exatamente quando a chave aceita
 * `className`/`slots`. As listas vêm dos arrays `xParts` exportados, a fonte
 * única de cada componente.
 */
interface PartsEntry<K extends KitComponentName> {
  /** Onde a chave vale, em palavras. */
  where: string;
  parts: [PartOf<K>] extends [never] ? null : readonly PartOf<K>[];
  root: "className" extends keyof Defaults<K> ? true : false;
  slots: "slots" extends keyof Defaults<K> ? true : false;
}

/** Cada chave de `KitComponentDefaults`, com as partes dela. Chave nova sem linha não compila. */
export const partsByKey: { [K in KitComponentName]: PartsEntry<K> } = {
  ActionBar: { where: "ActionBar", parts: actionBarParts, root: true, slots: false },
  ActionMenu: { where: "ActionMenu", parts: actionMenuParts, root: true, slots: false },
  Alert: { where: "Alert", parts: alertParts, root: true, slots: false },
  AppBar: { where: "AppBar", parts: appBarParts, root: true, slots: true },
  AppShell: { where: "AppShell", parts: appShellParts, root: true, slots: false },
  AutocompleteField: {
    where: "campo autocomplete",
    parts: autocompleteFieldParts,
    root: false,
    slots: false,
  },
  BottomNav: { where: "BottomNav", parts: bottomNavParts, root: true, slots: false },
  Breadcrumbs: { where: "Breadcrumbs", parts: breadcrumbsParts, root: true, slots: true },
  Button: {
    where: "Button, inclusive os internos (fechar do Dialog, do Chip)",
    parts: buttonParts,
    root: true,
    slots: false,
  },
  ButtonToggle: { where: "ButtonToggle", parts: buttonToggleParts, root: true, slots: false },
  Card: {
    where: "Card e os cartões internos (filtros)",
    parts: cardParts,
    root: true,
    slots: false,
  },
  CheckboxField: { where: "campo checkbox", parts: checkboxFieldParts, root: false, slots: false },
  Chip: { where: "Chip", parts: chipParts, root: true, slots: false },
  ChipGroup: { where: "ChipGroup", parts: chipGroupParts, root: true, slots: false },
  CodeBlock: {
    where: "CodeBlock e blocos de código do Markdown",
    parts: codeBlockParts,
    root: true,
    slots: false,
  },
  Collection: { where: "useCollection", parts: null, root: false, slots: false },
  CommandPalette: { where: "CommandPalette", parts: commandPaletteParts, root: true, slots: false },
  Confirmation: {
    where: "confirm() e o Descartar do Dialog",
    parts: confirmationParts,
    root: true,
    slots: true,
  },
  ContextMenu: { where: "ContextMenu", parts: contextMenuParts, root: true, slots: false },
  Container: { where: "Container", parts: null, root: true, slots: false },
  DataTable: { where: "DataTable", parts: dataTableParts, root: true, slots: true },
  DateField: { where: "campo date", parts: dateFieldParts, root: false, slots: false },
  Dialog: {
    where: "Dialog, FormDialog e as confirmações",
    parts: dialogParts,
    root: true,
    slots: false,
  },
  Drawer: { where: "Drawer", parts: drawerParts, root: true, slots: false },
  Field: { where: "moldura de todo campo", parts: fieldParts, root: false, slots: false },
  FileField: { where: "campo file", parts: fileFieldParts, root: false, slots: false },
  FormBuilder: { where: "FormBuilder", parts: formBuilderParts, root: true, slots: false },
  FormDialog: {
    where: "FormDialog (soma à chave Dialog)",
    parts: dialogParts,
    root: true,
    slots: false,
  },
  List: { where: "List", parts: listParts, root: true, slots: false },
  ListItem: { where: "ListItem", parts: listItemParts, root: true, slots: false },
  Markdown: { where: "Markdown", parts: markdownParts, root: true, slots: true },
  Metric: { where: "Metric", parts: metricParts, root: true, slots: false },
  NavList: {
    where: "a navegação da Drawer (submenu e partes)",
    parts: navListParts,
    root: false,
    slots: false,
  },
  OtpField: { where: "campo otp", parts: otpFieldParts, root: false, slots: false },
  Page: { where: "Page", parts: pageParts, root: true, slots: true },
  Pagination: { where: "Pagination", parts: paginationParts, root: true, slots: true },
  Popover: { where: "Popover", parts: popoverParts, root: true, slots: false },
  Progress: { where: "Progress", parts: progressParts, root: true, slots: false },
  QueryState: { where: "QueryState", parts: queryStateParts, root: true, slots: true },
  RadioField: { where: "campo radio", parts: radioFieldParts, root: false, slots: false },
  Row: { where: "Row", parts: null, root: true, slots: false },
  Col: { where: "Col", parts: null, root: true, slots: false },
  SaveBar: { where: "SaveBar", parts: saveBarParts, root: true, slots: true },
  SelectField: { where: "campo select", parts: selectFieldParts, root: false, slots: false },
  Skeleton: { where: "Skeleton de tabela", parts: skeletonParts, root: true, slots: false },
  SliderField: { where: "campo slider", parts: sliderFieldParts, root: false, slots: false },
  SplitLayout: { where: "SplitLayout", parts: splitLayoutParts, root: true, slots: false },
  Stack: { where: "Stack", parts: null, root: true, slots: false },
  Stepper: { where: "Stepper", parts: stepperParts, root: true, slots: true },
  SwitchField: { where: "campo switch", parts: switchFieldParts, root: false, slots: false },
  TableFilters: { where: "TableFilters", parts: tableFiltersParts, root: true, slots: true },
  Tabs: { where: "Tabs", parts: tabsParts, root: true, slots: true },
  Toast: { where: "Toast", parts: toastParts, root: true, slots: false },
  Tooltip: { where: "Tooltip (o balão)", parts: tooltipParts, root: true, slots: false },
  TruncatedText: { where: "TruncatedText", parts: truncatedTextParts, root: true, slots: false },
};

// Campos de texto sem partes próprias: a chave `Field` vale para eles.
const fieldOnly = ["TextField", "Textarea", "Number", "Currency", "Secret"] as const;

// A linha como a tabela a lê, sem o vínculo de tipo com a chave.
interface PartsRow {
  where: string;
  parts: readonly string[] | null;
  root: boolean;
  slots: boolean;
}

/** Uma lista de nomes com rótulo próprio (o rótulo nomeia a lista). */
function NameList({ label, names }: { label: string; names: readonly string[] }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="m-0 text-ui font-semibold">{label}</p>
      <ul aria-label={label} className="m-0 flex list-none flex-wrap gap-2 p-0">
        {names.map((name) => (
          <li key={name}>
            <code>{name}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * A tabela de componente, chave dos padrões, raiz e partes, gerada de
 * `partsByKey` (os arrays `xParts` exportados). Abaixo, os campos que só usam
 * a chave `Field`.
 */
export function PartsTable() {
  const keys = Object.keys(partsByKey) as KitComponentName[];
  return (
    <div className="sb-unstyled flex flex-col gap-6">
      {/* A tabela rola dentro da própria caixa no celular, sem estourar a página. */}
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th scope="col">Chave</th>
              <th scope="col">Onde vale</th>
              <th scope="col">className</th>
              <th scope="col">Partes (classNames)</th>
              <th scope="col">slots</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((key) => {
              const entry: PartsRow = partsByKey[key];
              return (
                <tr key={key}>
                  <th scope="row">
                    <code>{key}</code>
                  </th>
                  <td>{entry.where}</td>
                  <td>{entry.root ? "raiz" : "—"}</td>
                  <td>
                    {entry.parts ? (
                      <span className="flex flex-wrap gap-1">
                        {entry.parts.map((part) => (
                          <code key={part}>{part}</code>
                        ))}
                      </span>
                    ) : (
                      "sem partes"
                    )}
                  </td>
                  <td>{entry.slots ? "sim" : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <NameList label="Usam Field, sem partes próprias" names={fieldOnly} />
    </div>
  );
}
