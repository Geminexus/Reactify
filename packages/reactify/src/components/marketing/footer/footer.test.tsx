import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";

import { Footer, type FooterColumn } from "./footer";

const columns: FooterColumn[] = [
  {
    title: "Produto",
    links: [
      { label: "Preços", href: "/precos" },
      { label: "Status do serviço", href: "https://status.example.com" },
    ],
  },
  { title: "Empresa", links: [{ label: "Sobre", href: "/sobre" }] },
];

describe("Footer", () => {
  it("tem uma navegação nomeada e um grupo de links por coluna", () => {
    render(<Footer columns={columns} />);

    const nav = within(screen.getByRole("contentinfo")).getByRole("navigation", {
      name: "Rodapé",
    });
    expect(within(nav).getByRole("heading", { level: 2, name: "Produto" })).toBeInTheDocument();
    const product = within(nav).getByRole("list", { name: "Produto" });
    expect(within(product).getAllByRole("listitem")).toHaveLength(2);
    expect(within(nav).getByRole("list", { name: "Empresa" })).toBeInTheDocument();
  });

  it("o link que sai do site abre em nova aba e avisa o leitor de tela", () => {
    render(<Footer columns={columns} />);

    const outside = screen.getByRole("link", { name: /Status do serviço/ });
    expect(outside).toHaveAttribute("target", "_blank");
    expect(outside).toHaveAttribute("rel", "noopener noreferrer");
    // O jsdom junta o texto escondido sem espaço; o navegador põe um (a story confere).
    expect(outside).toHaveAccessibleName(/^Status do serviço\s*\(abre em nova aba\)$/);
    expect(screen.getByRole("link", { name: "Preços" })).not.toHaveAttribute("target");
  });

  it("a rede social tem o nome dado, e o ícone fica fora da leitura", () => {
    render(
      <Footer
        social={[
          { label: "Instagram da Loja Aurora", href: "https://instagram.com/aurora", icon: "IG" },
        ]}
      />,
    );
    expect(
      screen.getByRole("link", { name: "Instagram da Loja Aurora, abre em nova aba" }),
    ).toHaveAttribute("href", "https://instagram.com/aurora");
  });

  it("no layout simple, os links viram uma lista só, sem os títulos", () => {
    render(<Footer layout="simple" columns={columns} />);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(
      within(screen.getByRole("navigation", { name: "Rodapé" })).getAllByRole("link"),
    ).toHaveLength(3);
  });
});
