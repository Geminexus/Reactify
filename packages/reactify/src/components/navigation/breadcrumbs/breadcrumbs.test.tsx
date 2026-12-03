import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Breadcrumbs } from "./breadcrumbs";
import { KitDefaults } from "../../../lib/kit-defaults";
import { KitProvider } from "../../../lib/kit-provider";

const items = [
  { label: "Clientes", href: "/clientes" },
  { label: "Mercado Central", href: "/clientes/1" },
  { label: "Pedidos", href: "/clientes/1/pedidos" },
];

describe("Breadcrumbs", () => {
  it("o último item é a página atual, sem link", () => {
    render(<Breadcrumbs items={items} />);

    expect(screen.getByRole("link", { name: "Clientes" })).toHaveAttribute("href", "/clientes");
    expect(screen.getByText("Pedidos")).toHaveAttribute("aria-current", "page");
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).not.toContain(
      "/clientes/1/pedidos",
    );
  });

  it("o link usa o renderer do KitProvider e mantém o href", () => {
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a href={href} data-router="1" {...props}>
            {children}
          </a>
        )}
      >
        <Breadcrumbs items={items} />
      </KitProvider>,
    );

    const link = screen.getByRole("link", { name: "Clientes" });
    expect(link).toHaveAttribute("data-router", "1");
    expect(link).toHaveAttribute("href", "/clientes");
  });
});

describe("Breadcrumbs classNames", () => {
  it("classNames.link chega nos links, current na página atual e a dos padrões soma", () => {
    render(
      <KitDefaults value={{ Breadcrumbs: { classNames: { current: "custom-current-defaults" } } }}>
        <Breadcrumbs
          items={items}
          className="custom-root"
          classNames={{ link: "custom-link", item: "custom-item" }}
        />
      </KitDefaults>,
    );

    expect(screen.getByRole("link", { name: "Clientes" })).toHaveClass("custom-link");
    expect(screen.getByText("Pedidos")).toHaveClass("custom-current-defaults");
    expect(screen.getByText("Pedidos")).not.toHaveClass("custom-link");
    expect(screen.getByRole("navigation")).toHaveClass("custom-root");
    expect(screen.getByRole("link", { name: "Clientes" }).closest("li")).toHaveClass("custom-item");
  });
});
