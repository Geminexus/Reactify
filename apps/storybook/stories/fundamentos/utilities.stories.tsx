import { useId, useState } from "react";
import { expect, fireEvent, waitFor } from "storybook/test";

import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import {
  useBreakpoint,
  useContainerDisplay,
  useDisplay,
  useElementSize,
  useFormat,
  useResponsiveValue,
} from "@geminexus/reactify/helpers";
import { Label } from "@geminexus/reactify/primitives/label";
import preview from "../../.storybook/preview";

// A engine de breakpoints por contêiner num navegador de verdade: a única prova
// de que o `@kit-md:` do CSS e o `useContainerDisplay` do JS concordam na mesma
// largura (a área de dentro do painel). O guia dos utilitários mora no site
// (`recursos/utilitarios`, `recursos/breakpoints-e-responsividade`).
// `!manifest`: não é peça do kit.
const meta = preview.meta({
  title: "Fundamentos/Utilitários",
  tags: ["!manifest"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A engine de breakpoints por contêiner num navegador: o `@kit-md:` e o `useContainerDisplay` concordam na mesma largura.",
      },
    },
  },
});

const products = [
  { sku: "CAF-250", name: "Café torrado em grãos 250 g", price: 38.9, stock: 124 },
  { sku: "CAN-350", name: "Caneca de cerâmica esmaltada 350 ml", price: 54, stock: 37 },
  { sku: "FIL-102", name: "Filtro de papel nº 102, caixa com 40", price: 12.5, stock: 410 },
  { sku: "PRE-600", name: "Prensa francesa de vidro 600 ml", price: 149, stock: 0 },
  { sku: "MOE-MAN", name: "Moedor manual com regulagem de moagem", price: 219, stock: 12 },
  { sku: "GAR-1L", name: "Garrafa térmica de inox 1 litro", price: 129.9, stock: 58 },
];

/**
 * A engine de breakpoints para o dev: um painel com largura ajustável, medido pelo
 * `useContainerDisplay` e pelo `useElementSize`, com uma grade de produtos em
 * `useResponsiveValue({ base: 1, sm: 2, md: 3 }, { container })`. Ao lado, o
 * `useDisplay()` da tela, que não muda com o painel.
 */
function ContainerBreakpoints() {
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const [width, setWidth] = useState(860);
  const sliderId = useId();
  const { formatNumber } = useFormat();
  const screen = useDisplay();
  const screenFromMd = useBreakpoint("md");
  const box = useContainerDisplay(panel);
  const size = useElementSize(panel);
  const columns = useResponsiveValue({ base: 1, sm: 2, md: 3 }, { container: panel }) ?? 1;

  return (
    <div className="flex flex-col gap-4">
      <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-body">
        <div className="flex items-center gap-2">
          <dt className="text-muted-foreground">Tela (useDisplay)</dt>
          <dd className="m-0">
            <Chip>{screen.name}</Chip>
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="text-muted-foreground">Tela ≥ md (useBreakpoint)</dt>
          <dd className="m-0">
            <Chip>{screenFromMd ? "sim" : "não"}</Chip>
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="text-muted-foreground">Contêiner (useContainerDisplay)</dt>
          <dd className="m-0" data-testid="container-name">
            <Chip color="primary">{box.measured ? box.name : "medindo"}</Chip>
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="text-muted-foreground">Largura medida (useElementSize)</dt>
          <dd className="m-0 tabular-nums">
            {size ? `${formatNumber("integer", Math.round(size.width))} px` : "—"}
          </dd>
        </div>
      </dl>
      <div className="flex max-w-md items-center gap-3">
        <Label htmlFor={sliderId} className="shrink-0">
          Largura do painel
        </Label>
        <input
          id={sliderId}
          type="range"
          min={320}
          max={1100}
          step={10}
          value={width}
          onChange={(event) => setWidth(Number(event.target.value))}
          className="w-full accent-primary"
        />
      </div>
      <section
        ref={setPanel}
        aria-label="Catálogo de produtos"
        style={{ width }}
        className="@container flex max-w-full flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground"
      >
        {/* Só CSS, sem JS: a variante `@kit-md:` lê o mesmo breakpoint do contêiner. */}
        <p className="m-0 text-caption text-muted-foreground">
          <span className="@kit-md:hidden">Pelo CSS (@kit-md:): abaixo de md</span>
          <span className="hidden @kit-md:inline">Pelo CSS (@kit-md:): md ou mais</span>
        </p>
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
              <span className="font-mono text-caption text-muted-foreground">{product.sku}</span>
              <span className="flex items-baseline justify-between gap-2">
                <span className="tabular-nums">{formatNumber("currency", product.price)}</span>
                <span className="text-caption text-muted-foreground tabular-nums">
                  {product.stock === 0
                    ? "Sem estoque"
                    : `${formatNumber("integer", product.stock)} em estoque`}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export const Breakpoints = meta.story({
  name: "Breakpoints",
  parameters: {
    docs: {
      description: {
        story:
          'A engine de breakpoints por contêiner: o controle muda a largura do painel, e o `useContainerDisplay` diz o breakpoint dele, com os mesmos nomes e valores da tela (`sm` 640px, `md` 768px, medidos na área de dentro). A grade de produtos usa `useResponsiveValue({ base: 1, sm: 2, md: 3 }, { container })`: uma coluna abaixo de 640px, duas até 768px e três a partir dele. A linha de cima faz o mesmo só com CSS, pela variante `@kit-md:`. O `useDisplay()` e o `useBreakpoint("md")` da tela não mudam com o painel.',
      },
    },
  },
  render: () => <ContainerBreakpoints />,
  play: async ({ canvas }) => {
    const slider = canvas.getByLabelText("Largura do painel");
    const grid = canvas.getByRole("list", { name: "Produtos" });
    const columns = () => getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    // O painel tem 16px de padding e 1px de borda de cada lado: a área de dentro
    // é a largura menos 34px.
    fireEvent.change(slider, { target: { value: "740" } });
    await waitFor(() => expect(canvas.getByTestId("container-name")).toHaveTextContent("sm"));
    await expect(columns()).toBe(2);
    // 790px de caixa dão 756px de área de dentro: ainda `sm` (a borda de fora
    // daria `md`). O JS e o `@kit-md:` do CSS concordam no limite.
    const cssBelow = canvas.getByText("Pelo CSS (@kit-md:): abaixo de md");
    const cssFromMd = canvas.getByText("Pelo CSS (@kit-md:): md ou mais");
    fireEvent.change(slider, { target: { value: "790" } });
    await waitFor(() => expect(canvas.getByText("756 px")).toBeInTheDocument());
    await expect(canvas.getByTestId("container-name")).toHaveTextContent("sm");
    await expect(columns()).toBe(2);
    await expect(cssBelow).toBeVisible();
    await expect(cssFromMd).not.toBeVisible();
    fireEvent.change(slider, { target: { value: "860" } });
    await waitFor(() => expect(canvas.getByTestId("container-name")).toHaveTextContent("md"));
    await expect(columns()).toBe(3);
    await expect(cssBelow).not.toBeVisible();
    await expect(cssFromMd).toBeVisible();
    fireEvent.change(slider, { target: { value: "500" } });
    await waitFor(() => expect(canvas.getByTestId("container-name")).toHaveTextContent("base"));
    await expect(columns()).toBe(1);
  },
});
