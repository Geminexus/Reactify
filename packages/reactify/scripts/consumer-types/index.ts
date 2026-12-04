// Consumidor mínimo dos tipos publicados: importa pelo nome do pacote, que o
// `exports` resolve para o `dist`. Compila com `moduleResolution` `nodenext` e
// `bundler` (`make test:types-consumer`), sem `skipLibCheck`.
import { Button, type ButtonProps } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import { Badge } from "@geminexus/reactify/primitives/badge";
import { applyMask, cn } from "@geminexus/reactify/helpers";
import { KitProvider, useKit } from "@geminexus/reactify/lib/kit-provider";
import { ThemedDocsContainer } from "@geminexus/reactify/storybook/docs-container";
import {
  DataTable as RootDataTable,
  FormBuilder as RootFormBuilder,
  KitProvider as RootKitProvider,
  type ColumnConfig as RootColumnConfig,
  type DataTableProps as RootDataTableProps,
  type FormSection as RootFormSection,
  type KitColor,
  type KitProviderProps as RootKitProviderProps,
} from "@geminexus/reactify";

export const masked: string = applyMask("52998224725", "cpf");
export const classes: string = cn("px-2", "px-4");
export const props: ButtonProps = { children: "Salvar" };
export const button: typeof Button = Button;
export const provider: typeof KitProvider = KitProvider;
export const kit: typeof useKit = useKit;

// Tipo resolvido de verdade, não `any`: o erro abaixo precisa acontecer.
// @ts-expect-error applyMask devolve string.
export const wrong: number = applyMask("52998224725", "cpf");

// Os mesmos componentes que o playground usa (apps/playground).
export const card: typeof Card = Card;
export const formBuilder: typeof FormBuilder = FormBuilder;
export const badge: typeof Badge = Badge;

// Bloco da vitrine com CSS de efeito no JS: o `.d.ts` não pode importar o `.css`.
export const docsContainer: typeof ThemedDocsContainer = ThemedDocsContainer;

// Só pela raiz do pacote: o uso mínimo de tabela, formulário e provider.
interface RootOrder {
  id: string;
  customer: string;
  total: number;
}

const rootColumns: RootColumnConfig<RootOrder>[] = [
  { id: "customer", header: "Cliente", type: "text", sortable: true },
  { id: "total", header: "Total", type: "number", format: "currency" },
];

export const rootTable: RootDataTableProps<RootOrder> = {
  mode: "client",
  rows: [{ id: "p1", customer: "Ana Souza", total: 129.9 }],
  columns: rootColumns,
  getRowId: (row) => row.id,
  query: { status: "success", error: null, isFetching: false, refetch: () => undefined },
  empty: { title: "Nenhum pedido ainda" },
  state: { page: 1, pageSize: 10, filters: {} },
  onStateChange: () => undefined,
};

export const rootSections: RootFormSection<{ customer: string }>[] = [
  { title: "Cliente", fields: [{ type: "text", name: "customer", label: "Nome" }] },
];

export const rootDataTable: typeof RootDataTable = RootDataTable;
export const rootFormBuilder: typeof RootFormBuilder = RootFormBuilder;
export const rootProvider: RootKitProviderProps = {
  locale: "pt-BR",
  currency: "BRL",
  children: null,
};
export const rootProviderComponent: typeof RootKitProvider = RootKitProvider;
export const rootColor: KitColor = "primary";
