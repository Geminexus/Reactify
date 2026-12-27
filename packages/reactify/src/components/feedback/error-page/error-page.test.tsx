import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ErrorPage } from "./error-page";
import { KitProvider } from "../../../lib/kit-provider";

describe("ErrorPage", () => {
  it("status 404 sai com título em h1, descrição e a volta ao início, sem tentar de novo", () => {
    render(<ErrorPage status={404} onRetry={vi.fn()} />);

    expect(screen.getByRole("heading", { level: 1, name: "Página não encontrada" })).toBeVisible();
    expect(screen.getByText("O endereço pode ter mudado ou a página foi removida.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", "/");
    // Buscar de novo não muda a resposta de um 404.
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).not.toBeInTheDocument();
  });

  it("lê o tipo e o detalhe do erro capturado, nunca a message crua", () => {
    const error = Object.assign(new Error("Request failed with status code 403"), {
      status: 403,
      detail: "Só o financeiro vê as faturas.",
    });
    render(<ErrorPage error={error} code />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sem acesso");
    expect(screen.getByText("Só o financeiro vê as faturas.")).toBeVisible();
    expect(screen.getByText("403")).toBeVisible();
    expect(screen.queryByText(/Request failed/)).not.toBeInTheDocument();
  });

  it("falha do servidor com onRetry assíncrono deixa o botão em andamento até terminar", async () => {
    const user = userEvent.setup();
    let finish!: () => void;
    const onRetry = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(
      <KitProvider>
        <ErrorPage status={500} onRetry={onRetry} homeHref="/painel" />
      </KitProvider>,
    );

    const retry = screen.getByRole("button", { name: "Tentar de novo" });
    await user.click(retry);
    await waitFor(() => expect(retry).toHaveAttribute("aria-busy", "true"));
    finish();
    await waitFor(() => expect(retry).not.toHaveAttribute("aria-busy"));
    expect(screen.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute(
      "href",
      "/painel",
    );
  });

  it("actions troca as padrão e homeHref={false} tira a volta", () => {
    const { rerender } = render(
      <ErrorPage status={403} actions={[{ label: "Pedir acesso", onSelect: vi.fn() }]} />,
    );
    expect(screen.getByRole("button", { name: "Pedir acesso" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Voltar ao início" })).not.toBeInTheDocument();

    rerender(<ErrorPage status="maintenance" homeHref={false} />);
    expect(screen.getByRole("heading", { level: 1, name: "Em manutenção" })).toBeVisible();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
