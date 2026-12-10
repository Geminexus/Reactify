import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";

import { KitDefaults } from "../../../lib/kit-defaults";
import { List, type ListProps } from "./list";

interface Row {
  id: string;
  name: string;
}

const rows: Row[] = [
  { id: "pd_1", name: "Pedido 1042" },
  { id: "pd_2", name: "Pedido 1043" },
];

function OrderList(props: Partial<ListProps<Row>>) {
  return (
    <List
      label="Pedidos"
      items={rows}
      render={(row) => ({ id: row.id, title: row.name })}
      {...(props as object)}
    />
  );
}

function list() {
  return screen.getByRole("list", { name: "Pedidos" });
}

function firstItem() {
  return within(list()).getAllByRole("listitem")[0]!;
}

// As classes vêm das tabelas estáticas (`listRowDensityTables`): o teste fixa a
// tradução de prop para classe, o que o CSS faz com ela é do `density.css`.
const listRow = {
  inherit: "[--density-row-padding-y:var(--density-list-row-padding-y)]",
  mdInherit: "md:[--density-row-padding-y:var(--density-list-row-padding-y)]",
  compact: "[--density-row-padding-y:var(--density-compact-cell-padding-y)]",
  default: "[--density-row-padding-y:var(--density-default-cell-padding-y)]",
  comfortable: "[--density-row-padding-y:var(--density-comfortable-cell-padding-y)]",
};

describe("List em linhas: a densidade sai do ul, na escala da célula", () => {
  it("sem densidade, o ul aponta para a variável da lista", () => {
    render(<OrderList />);

    expect(list()).toHaveClass(listRow.inherit);
  });

  it.each(["compact", "default", "comfortable"] as const)(
    "density=%s põe o degrau da célula no ul e o item herda",
    (density) => {
      render(<OrderList density={density} />);

      expect(list()).toHaveClass(listRow[density]);
      expect(firstItem()).toHaveClass("py-(--density-row-padding-y)");
      expect(firstItem().className).not.toContain(`--density-${density}-row-padding-y`);
    },
  );

  it("{ mobile: compact } dá o compact na base e volta à subárvore no md", () => {
    render(<OrderList density={{ mobile: "compact" }} />);

    expect(list()).toHaveClass(listRow.compact, listRow.mdInherit);
    expect(firstItem()).toHaveClass("py-(--density-row-padding-y)");
  });

  it("o { mobile } compõe com o KitDefaults.List.density acima do celular", () => {
    render(
      <KitDefaults value={{ List: { density: "comfortable" } }}>
        <OrderList density={{ mobile: "compact" }} />
      </KitDefaults>,
    );

    expect(list()).toHaveClass(
      listRow.compact,
      "md:[--density-row-padding-y:var(--density-comfortable-cell-padding-y)]",
    );
  });

  it("a densidade da List vence o KitDefaults.ListItem.density nos itens", () => {
    render(
      <KitDefaults value={{ ListItem: { density: "comfortable" } }}>
        <OrderList density="compact" />
      </KitDefaults>,
    );

    expect(list()).toHaveClass(listRow.compact);
    expect(firstItem()).toHaveClass("py-(--density-row-padding-y)");
    expect(firstItem().className).not.toContain("--density-comfortable-row-padding-y");
  });
});

describe("List em grade: o item segue a escala da linha", () => {
  it("sem densidade, o cartão segue a da subárvore", () => {
    render(<OrderList layout="grid" />);

    expect(firstItem()).toHaveClass("py-(--density-row-padding-y)");
  });

  it("{ mobile: compact } dá o compact na base e volta à subárvore no md", () => {
    render(<OrderList layout="grid" density={{ mobile: "compact" }} />);

    expect(firstItem()).toHaveClass(
      "py-(--density-compact-row-padding-y)",
      "md:py-(--density-row-padding-y)",
    );
  });
});

describe("List em grade: o raio do cartão é uma variável", () => {
  const cover = <img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />;

  it("o cartão e a capa leem --list-card-radius, e o respiro de cima sai sem !important", () => {
    const { container } = render(
      <List
        label="Pedidos"
        layout="grid"
        items={rows}
        render={(row) => ({ id: row.id, title: row.name, cover })}
        classNames={{ item: "[--list-card-radius:var(--radius-2xl)]" }}
      />,
    );
    const item = firstItem();
    const coverPart = container.querySelector("[data-slot=list-item-cover]")!;

    expect(item).toHaveClass(
      "rounded-(--list-card-radius)",
      "[--list-card-radius:var(--radius-2xl)]",
    );
    expect(item.className).not.toContain("[--list-card-radius:var(--radius-xl)]");
    expect(item.className).not.toMatch(/pt-0!/);
    expect(coverPart.className).toContain("var(--list-card-radius)");
  });
});
