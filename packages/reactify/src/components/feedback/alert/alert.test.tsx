import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KitDefaults } from "../../../lib/kit-defaults";
import { Alert, getDismissDirection } from "./alert";

// Os tokens de movimento entram zerados pelo setup dos testes (como no
// movimento reduzido): a saída vira troca direta e nada espera fim de animação.
// O jsdom não implementa `inert`; o aviso não removido fora do Tab se prova
// no navegador (relatório da Task 32).

describe("Alert dispensável", () => {
  it("o X chama onDismiss uma vez, mesmo com clique repetido", async () => {
    const onDismiss = vi.fn();
    render(
      <Alert title="Custo perto do limite" onDismiss={onDismiss}>
        O projeto usou 90% do orçamento.
      </Alert>,
    );

    const close = screen.getByRole("button", { name: "Dispensar aviso" });
    await userEvent.click(close);
    await userEvent.click(close);

    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));
  });

  // Com movimento reduzido não há saída a esperar: o aviso não pode ficar
  // num estado intermediário (fora do lugar) antes de quem usa removê-lo.
  it("com movimento reduzido, o X dispensa no mesmo tick", () => {
    const onDismiss = vi.fn();
    render(<Alert title="Custo perto do limite" onDismiss={onDismiss} />);

    fireEvent.click(screen.getByRole("button", { name: "Dispensar aviso" }));

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("sem onDismiss não há botão de dispensar", () => {
    render(<Alert title="Entrega agendada" />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("dispensar pelo teclado leva o foco ao próximo elemento focável", async () => {
    const onDismiss = vi.fn();
    render(
      <>
        <button type="button">Antes</button>
        <Alert title="Custo perto do limite" onDismiss={onDismiss} />
        <button type="button">Depois</button>
      </>,
    );

    screen.getByRole("button", { name: "Dispensar aviso" }).focus();
    await userEvent.keyboard("{Enter}");

    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "Depois" })).toHaveFocus();
  });

  it("sem próximo focável, o foco volta ao anterior", async () => {
    const onDismiss = vi.fn();
    render(
      <>
        <button type="button">Antes</button>
        <Alert title="Custo perto do limite" onDismiss={onDismiss} />
      </>,
    );

    screen.getByRole("button", { name: "Dispensar aviso" }).focus();
    await userEvent.keyboard("{Enter}");

    await waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "Antes" })).toHaveFocus();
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
        <Alert
          title="Estoque baixo"
          classNames={{ title: "custom-title-instance" }}
          onDismiss={() => {}}
        >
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
