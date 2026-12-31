import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { KitProvider } from "../../../lib/kit-provider";
import { Link } from "./link";

// O jsdom junta o texto escondido sem espaço; o navegador põe um (a story confere).
const newTabName = /^Rastrear\s*\(abre em nova aba\)$/;

describe("Link", () => {
  it("destino do app vai pelo linkRenderer, sem nova aba", () => {
    const linkRenderer = vi.fn((href: string, children: React.ReactNode, props: object) => (
      <a data-router="" href={href} {...props}>
        {children}
      </a>
    ));
    render(
      <KitProvider linkRenderer={linkRenderer} toaster={false}>
        <Link href="/pedidos/1042">Pedido 1042</Link>
      </KitProvider>,
    );
    const link = screen.getByRole("link", { name: "Pedido 1042" });
    expect(link).toHaveAttribute("data-router");
    expect(link).not.toHaveAttribute("target");
    expect(link).not.toHaveAttribute("data-external");
  });

  it("destino de fora abre em nova aba, com o rel e o aviso ao leitor de tela", () => {
    render(<Link href="https://transportadora.com/rastreio">Rastrear</Link>);
    const link = screen.getByRole("link", { name: newTabName });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer noopener");
    expect(link).toHaveAttribute("data-external");
  });

  it("`newTab={false}` deixa o destino de fora na mesma aba, sem aviso", () => {
    render(
      <Link href="https://transportadora.com/rastreio" newTab={false}>
        Rastrear
      </Link>,
    );
    const link = screen.getByRole("link", { name: "Rastrear" });
    expect(link).not.toHaveAttribute("target");
  });

  it("sem `externalIcon`, a seta some e o aviso continua", () => {
    const { container } = render(
      <Link href="https://transportadora.com/rastreio" externalIcon={false}>
        Rastrear
      </Link>,
    );
    expect(container.querySelector('[data-slot="link-icon"]')).toBeNull();
    expect(screen.getByRole("link", { name: newTabName })).toBeInTheDocument();
  });
});
