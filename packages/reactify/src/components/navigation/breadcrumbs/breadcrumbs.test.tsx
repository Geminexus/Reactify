import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Breadcrumbs } from "./breadcrumbs";
import { KitProvider } from "../../../lib/kit-provider";

const items = [
  { label: "Agentes", href: "/agentes" },
  { label: "Triagem de chamados", href: "/agentes/1" },
  { label: "Execuções", href: "/agentes/1/execucoes" },
];

describe("Breadcrumbs", () => {
  it("o último item é a página atual, sem link", () => {
    render(<Breadcrumbs items={items} />);

    expect(screen.getByRole("link", { name: "Agentes" })).toHaveAttribute("href", "/agentes");
    expect(screen.getByText("Execuções")).toHaveAttribute("aria-current", "page");
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).not.toContain(
      "/agentes/1/execucoes",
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

    const link = screen.getByRole("link", { name: "Agentes" });
    expect(link).toHaveAttribute("data-router", "1");
    expect(link).toHaveAttribute("href", "/agentes");
  });
});
