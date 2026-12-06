import {
  ButtonToggle,
  Chip,
  ResponsiveScopeProvider,
  useContainerDisplay,
  useDisplay,
  useFormat,
  useResponsiveClasses,
  useResponsiveValue,
  type ResponsiveTables,
} from "@geminexus/reactify";
import { useState } from "react";

const products = [
  { sku: "CAF-250", name: "Café torrado em grãos 250 g", price: 38.9, stock: 46 },
  { sku: "CAF-500", name: "Café moído extraforte 500 g", price: 29.5, stock: 120 },
  { sku: "CAN-350", name: "Caneca de cerâmica 350 ml", price: 54, stock: 0 },
  { sku: "PRE-600", name: "Prensa francesa 600 ml", price: 149, stock: 9 },
  { sku: "MOE-MAN", name: "Moedor manual de café", price: 219, stock: 12 },
  { sku: "GAR-1L", name: "Garrafa térmica de inox 1 l", price: 129.9, stock: 58 },
];

const widths = [
  { value: "360", label: "360 px" },
  { value: "700", label: "700 px" },
  { value: "900", label: "900 px" },
];

// #region tables
// As classes escritas por inteiro, para o Tailwind vê-las: uma tabela para a
// tela e outra para o contêiner.
const headerTables = {
  screen: {
    base: { row: "flex-row", column: "flex-col" },
    sm: { row: "sm:flex-row", column: "sm:flex-col" },
    md: { row: "md:flex-row", column: "md:flex-col" },
    lg: { row: "lg:flex-row", column: "lg:flex-col" },
    xl: { row: "xl:flex-row", column: "xl:flex-col" },
  },
  container: {
    base: { row: "flex-row", column: "flex-col" },
    sm: { row: "@kit-sm:flex-row", column: "@kit-sm:flex-col" },
    md: { row: "@kit-md:flex-row", column: "@kit-md:flex-col" },
    lg: { row: "@kit-lg:flex-row", column: "@kit-lg:flex-col" },
    xl: { row: "@kit-xl:flex-row", column: "@kit-xl:flex-col" },
  },
} satisfies ResponsiveTables<"row" | "column">;
// #endregion

/** O conteúdo do painel: lê o escopo de contêiner do provider em volta. */
function Catalog() {
  const { formatNumber } = useFormat();
  // #region value
  // Por JS: muda a árvore (quantas colunas). Dentro do escopo, mede o painel.
  const columns = useResponsiveValue({ base: 1, sm: 2, md: 3 }) ?? 1;
  // Por CSS: só a direção do cabeçalho; sem salto na primeira pintura.
  const header = useResponsiveClasses({ base: "column", sm: "row" }, headerTables, "column");
  // #endregion
  return (
    <>
      <div className={`flex justify-between gap-1 ${header}`}>
        <span className="text-ui font-semibold">Catálogo</span>
        <span className="text-meta text-muted-foreground">{products.length} produtos</span>
      </div>
      <ul
        aria-label="Produtos"
        className="m-0 grid list-none gap-3 p-0"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {products.map((product) => (
          <li
            key={product.sku}
            className="flex flex-col gap-1 rounded-md border border-border p-3 text-body"
          >
            <span className="font-medium">{product.name}</span>
            <span className="flex items-baseline justify-between gap-2">
              <span className="tabular-nums">{formatNumber("currency", product.price)}</span>
              <span className="text-meta text-muted-foreground tabular-nums">
                {product.stock === 0 ? "Sem estoque" : `${product.stock} em estoque`}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function PanelBreakpoints() {
  const [width, setWidth] = useState("700");
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const screen = useDisplay();
  const box = useContainerDisplay(panel);
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Largura do painel"
        mandatory
        value={[width]}
        onValueChange={([next]) => next && setWidth(next)}
        items={widths}
      />
      <p className="m-0 flex flex-wrap items-center gap-2 text-meta text-muted-foreground">
        Tela <Chip density="compact">{screen.name}</Chip>
        Painel{" "}
        <Chip density="compact" color="primary">
          {box.measured ? box.name : "medindo"}
        </Chip>
      </p>
      {/* #region scope */}
      <section
        ref={setPanel}
        aria-label="Painel do catálogo"
        style={{ width: `${width}px` }}
        className="@container flex max-w-full flex-col gap-3 rounded-lg border border-border bg-card p-4"
      >
        <ResponsiveScopeProvider scope="container" container={panel}>
          <Catalog />
        </ResponsiveScopeProvider>
      </section>
      {/* #endregion */}
    </div>
  );
}
