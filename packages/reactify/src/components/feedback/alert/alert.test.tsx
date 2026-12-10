import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Alert } from "./alert";
import { getDismissDirection } from "./alert-dismiss";

// Os tokens de movimento entram zerados pelo setup dos testes (como no
// movimento reduzido): a saída vira troca direta e nada espera fim de animação.
// O jsdom não implementa `inert`; o aviso não removido fora do Tab se prova
// no navegador (relatório da Task 32).

describe("Alert closable", () => {
  it("closable não controlado some depois do X, avisa onOpenChange(false) e depois onExited", async () => {
    const calls: string[] = [];
    const onOpenChange = vi.fn((open: boolean) => calls.push(`open:${open}`));
    const onExited = vi.fn(() => calls.push("exited"));
    render(
      <Alert title="Custo perto do limite" closable onOpenChange={onOpenChange} onExited={onExited}>
        O projeto usou 90% do orçamento.
      </Alert>,
    );

    const close = screen.getByRole("button", { name: "Dispensar aviso" });
    await userEvent.click(close);
    await userEvent.click(close);

    await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());
    expect(calls).toEqual(["open:false", "exited"]);
  });

  it("sem closable não há botão de dispensar", () => {
    render(<Alert title="Entrega agendada" />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("actions em função fecham o aviso sem estado no app", async () => {
    render(
      <Alert
        title="Pedido em separação"
        actions={({ close }) => <button onClick={close}>Entendi</button>}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Entendi" }));

    await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());
  });

  it("controlado que recusa fechar continua visível e o X segue funcionando", async () => {
    const onOpenChange = vi.fn();
    render(<Alert title="Custo perto do limite" closable open onOpenChange={onOpenChange} />);

    const close = screen.getByRole("button", { name: "Dispensar aviso" });
    await userEvent.click(close);
    await userEvent.click(close);

    expect(onOpenChange).toHaveBeenCalledTimes(2);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    // O jsdom não cria o atributo `inert`, mas guarda o valor atribuído a `.inert`.
    expect((screen.getByRole("status") as HTMLElement).inert).toBeFalsy();
  });

  it("open false vindo do app tira o aviso e open true o mostra de novo", async () => {
    const onExited = vi.fn();
    function Harness() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button onClick={() => setOpen((current) => !current)}>Alternar</button>
          <Alert title="Fatura paga" open={open} onExited={onExited} />
        </>
      );
    }
    render(<Harness />);

    await userEvent.click(screen.getByRole("button", { name: "Alternar" }));
    await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());
    expect(onExited).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole("button", { name: "Alternar" }));
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("dispensar pelo teclado leva o foco ao próximo elemento focável", async () => {
    render(
      <>
        <button type="button">Antes</button>
        <Alert title="Custo perto do limite" closable />
        <button type="button">Depois</button>
      </>,
    );

    screen.getByRole("button", { name: "Dispensar aviso" }).focus();
    await userEvent.keyboard("{Enter}");

    await waitFor(() => expect(screen.getByRole("button", { name: "Depois" })).toHaveFocus());
  });

  it("sem próximo focável, o foco volta ao anterior", async () => {
    render(
      <>
        <button type="button">Antes</button>
        <Alert title="Custo perto do limite" closable />
      </>,
    );

    screen.getByRole("button", { name: "Dispensar aviso" }).focus();
    await userEvent.keyboard("{Enter}");

    await waitFor(() => expect(screen.getByRole("button", { name: "Antes" })).toHaveFocus());
  });
});

describe("Alert com ícone, título e ações", () => {
  it("icon={false} não renderiza ícone", () => {
    render(
      <Alert tone="success" title="Fatura paga" icon={false}>
        O comprovante foi enviado ao cliente.
      </Alert>,
    );

    expect(screen.getByRole("status").querySelector("svg")).toBeNull();
  });

  it("ícone próprio substitui o do tom", () => {
    render(
      <Alert
        tone="info"
        title="Pedido em separação"
        icon={<svg data-testid="icone-proprio" aria-hidden />}
      />,
    );

    const icons = screen.getByRole("status").querySelectorAll("svg");
    expect(icons).toHaveLength(1);
    expect(icons[0]).toBe(screen.getByTestId("icone-proprio"));
  });

  it("as ações do aviso recebem o próprio clique", async () => {
    const onRetry = vi.fn();
    render(
      <Alert
        tone="danger"
        title="Não deu para emitir a nota"
        actions={<button onClick={onRetry}>Tentar de novo</button>}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

// O arrasto do `motion` lê coordenadas de página que o jsdom não calcula; a
// decisão do limiar fica numa função pura, e o gesto se prova na story.
describe("getDismissDirection", () => {
  it("soltar além de 80px dispensa para o lado do arrasto", () => {
    expect(getDismissDirection(120)).toBe(1);
    expect(getDismissDirection(-120)).toBe(-1);
  });

  it("soltar até 80px volta ao lugar", () => {
    expect(getDismissDirection(40)).toBe(0);
    expect(getDismissDirection(-80)).toBe(0);
  });
});

describe("Alert classNames", () => {
  it("classNames.title chega no título e defaults.Alert.classNames.close no botão de dispensar", () => {
    render(
      <KitDefaults value={{ Alert: { classNames: { close: "custom-close-defaults" } } }}>
        <Alert title="Estoque baixo" classNames={{ title: "custom-title-instance" }} closable>
          Restam 3 unidades.
        </Alert>
      </KitDefaults>,
    );

    expect(screen.getByText("Estoque baixo")).toHaveClass("custom-title-instance");
    expect(screen.getByRole("button", { name: "Dispensar aviso" })).toHaveClass(
      "custom-close-defaults",
    );
  });

  it("className dos padrões soma na raiz e as demais partes recebem a classe", () => {
    render(
      <KitDefaults value={{ Alert: { className: "custom-root-defaults" } }}>
        <Alert
          title="Estoque baixo"
          icon={<svg data-testid="icon" />}
          actions={<a href="/estoque">Ver estoque</a>}
          classNames={{
            icon: "custom-icon",
            content: "custom-content",
            actions: "custom-actions",
          }}
        >
          Restam 3 unidades.
        </Alert>
      </KitDefaults>,
    );

    expect(screen.getByRole("status")).toHaveClass("custom-root-defaults");
    expect(screen.getByTestId("icon").parentElement).toHaveClass("custom-icon");
    expect(screen.getByText("Restam 3 unidades.")).toHaveClass("custom-content");
    expect(screen.getByRole("link", { name: "Ver estoque" }).parentElement).toHaveClass(
      "custom-actions",
    );
  });
});

describe("Alert atributos da raiz", () => {
  it("os data-* de estado do kit vencem os do app na raiz", () => {
    const appProps = { "data-tone": "success", "data-slot": "meu-aviso" };
    render(
      <Alert tone="danger" title="Falha no envio" {...appProps}>
        A fatura não foi enviada.
      </Alert>,
    );
    const root = screen.getByRole("alert");
    expect(root).toHaveAttribute("data-tone", "danger");
    expect(root).toHaveAttribute("data-slot", "alert");
  });
});

describe("Alert slots", () => {
  it("slots.icon dos padrões troca o ícone de um tom e mantém o dos outros", () => {
    render(
      <KitDefaults
        value={{
          Alert: {
            slots: {
              icon: ({ tone }, renderDefault) =>
                tone === "danger" ? <svg data-testid="icone-proprio" /> : renderDefault(),
            },
          },
        }}
      >
        <Alert tone="danger" title="Falha no envio" />
        <Alert tone="info" icon={<svg data-testid="icone-info" />} title="Novo recurso" />
      </KitDefaults>,
    );
    expect(screen.getByTestId("icone-proprio")).toBeInTheDocument();
    expect(screen.getByTestId("icone-info")).toBeInTheDocument();
  });

  it("slots.title envolve o texto no elemento do kit", () => {
    render(
      <Alert
        headingLevel={3}
        title="Custo perto do limite"
        slots={{ title: ({ title }) => <>{title} (90%)</> }}
      />,
    );
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent(
      "Custo perto do limite (90%)",
    );
  });

  it("slots.close troca o X e o close do slot fecha o aviso", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Alert
        title="Custo perto do limite"
        closable
        onOpenChange={onOpenChange}
        slots={{
          close: ({ close, label }) => (
            <button type="button" onClick={close}>
              {label} agora
            </button>
          ),
        }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Dispensar aviso agora" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    await waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());
  });
});
