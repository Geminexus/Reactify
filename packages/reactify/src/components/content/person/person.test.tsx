import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Person } from "./person";

describe("Person", () => {
  it("mostra o nome e a descrição, com o avatar fora do leitor de tela", () => {
    render(<Person name="Renata Souza" description="renata@lojaaurora.com.br" />);

    expect(screen.getByText("Renata Souza")).toBeInTheDocument();
    expect(screen.getByText("renata@lojaaurora.com.br")).toBeInTheDocument();
    // O nome está escrito: as iniciais não viram uma imagem com o mesmo nome.
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("com href, a pessoa inteira é um link só, com o nome nela", () => {
    render(<Person name="Renata Souza" description="Gerente" href="/clientes/renata" />);

    const link = screen.getByRole("link", { name: /Renata Souza/ });
    expect(link).toHaveAttribute("href", "/clientes/renata");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("carregando, troca a pessoa pelo esqueleto e avisa que está ocupado", () => {
    const { container } = render(<Person name="Renata Souza" description="Gerente" loading />);

    expect(screen.queryByText("Renata Souza")).not.toBeInTheDocument();
    expect(container.querySelector("[data-slot=person]")).toHaveAttribute("aria-busy", "true");
  });
});
