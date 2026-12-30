import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Banner } from "./banner";

beforeEach(() => {
  window.localStorage.clear();
});

describe("Banner", () => {
  it("anuncia com calma por padrão e na hora com `urgent` ou cor de erro", () => {
    const { rerender } = render(<Banner>Frete grátis até domingo.</Banner>);
    expect(screen.getByRole("status")).toHaveTextContent("Frete grátis até domingo.");
    rerender(<Banner color="danger">Você está sem conexão.</Banner>);
    expect(screen.getByRole("alert")).toHaveTextContent("Você está sem conexão.");
    rerender(
      <Banner color="danger" urgent={false}>
        Fatura em atraso.
      </Banner>,
    );
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("o X fecha sem estado no app e avisa o `onOpenChange`", async () => {
    const onOpenChange = vi.fn();
    render(
      <Banner closable onOpenChange={onOpenChange}>
        Manutenção no sábado, às 22h.
      </Banner>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Dispensar aviso" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("controlada, só fecha quando o `open` muda", async () => {
    render(
      <Banner closable open>
        Manutenção no sábado, às 22h.
      </Banner>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Dispensar aviso" }));
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("com `storageKey`, a faixa fechada não volta na visita seguinte", async () => {
    const first = render(
      <Banner closable storageKey="anuncio-versao-2">
        Lançamos a versão 2.
      </Banner>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Dispensar aviso" }));
    first.unmount();
    render(
      <Banner closable storageKey="anuncio-versao-2">
        Lançamos a versão 2.
      </Banner>,
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    // Outro anúncio, outra chave: aparece.
    render(
      <Banner closable storageKey="anuncio-versao-3">
        Lançamos a versão 3.
      </Banner>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Lançamos a versão 3.");
  });

  it("o conteúdo em função fecha a faixa pelo `close`", async () => {
    render(
      <Banner storageKey="aviso-cookies">
        {({ close }) => (
          <>
            Usamos cookies. <button onClick={close}>Entendi</button>
          </>
        )}
      </Banner>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Entendi" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(window.localStorage.getItem("aviso-cookies")).not.toBeNull();
  });

  it("a ação com `href` sai como link", () => {
    render(
      <Banner action={{ label: "Renovar plano", href: "/plano" }}>O plano vence em 3 dias.</Banner>,
    );
    expect(screen.getByRole("link", { name: "Renovar plano" })).toHaveAttribute("href", "/plano");
  });
});
