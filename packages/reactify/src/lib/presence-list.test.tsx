import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PresenceList, usePresenceItem } from "./presence-list";

// Um item mínimo que aplica a presença no `li`, como o `ListItem` faz.
function Row({ name }: { name: string }) {
  const presence = usePresenceItem();
  return (
    <li data-testid={name} {...presence}>
      {name}
    </li>
  );
}

function Rows({ names }: { names: string[] }) {
  return (
    <ul>
      <PresenceList>
        {names.map((name) => (
          <Row key={name} name={name} />
        ))}
      </PresenceList>
    </ul>
  );
}

const names = () => screen.queryAllByRole("listitem").map((item) => item.textContent);

describe("PresenceList com movimento", () => {
  // O setup zera as durações (movimento reduzido); aqui valem as do tema.
  let tokens: HTMLStyleElement;
  beforeEach(() => {
    tokens = document.createElement("style");
    tokens.textContent = ":root { --duration-base: 220ms; --duration-fast: 150ms; }";
    document.head.append(tokens);
  });
  afterEach(() => {
    tokens.remove();
    vi.useRealTimers();
  });

  it("a primeira renderização não anima", () => {
    render(<Rows names={["Pedido 1", "Pedido 2"]} />);
    expect(screen.getByTestId("Pedido 1")).not.toHaveAttribute("data-presence");
    expect(screen.getByTestId("Pedido 2")).not.toHaveAttribute("data-presence");
  });

  it("o item novo entra com `enter` e perde a marca no fim da animação", () => {
    const { rerender } = render(<Rows names={["Pedido 1"]} />);
    rerender(<Rows names={["Pedido 1", "Pedido 2"]} />);
    expect(screen.getByTestId("Pedido 2")).toHaveAttribute("data-presence", "enter");
    expect(screen.getByTestId("Pedido 1")).not.toHaveAttribute("data-presence");

    fireEvent.animationEnd(screen.getByTestId("Pedido 2"));
    expect(screen.getByTestId("Pedido 2")).not.toHaveAttribute("data-presence");
  });

  it("o item removido fica com `exit`, sem receber foco nem clique, até o fim da animação", () => {
    const { rerender } = render(<Rows names={["Pedido 1", "Pedido 2", "Pedido 3"]} />);
    rerender(<Rows names={["Pedido 1", "Pedido 3"]} />);

    const leaving = screen.getByTestId("Pedido 2");
    expect(leaving).toHaveAttribute("data-presence", "exit");
    expect(leaving).toHaveAttribute("inert");
    // Continua no mesmo lugar enquanto sai.
    expect(names()).toEqual(["Pedido 1", "Pedido 2", "Pedido 3"]);

    // A animação de um filho não conta: só a do próprio item.
    const child = document.createElement("span");
    leaving.append(child);
    fireEvent.animationEnd(child);
    expect(screen.getByTestId("Pedido 2")).toBeInTheDocument();

    fireEvent.animationEnd(leaving);
    expect(names()).toEqual(["Pedido 1", "Pedido 3"]);
  });

  it("sem o fim da animação, o prazo de segurança tira o item", () => {
    vi.useFakeTimers();
    const { rerender } = render(<Rows names={["Pedido 1", "Pedido 2"]} />);
    rerender(<Rows names={["Pedido 1"]} />);
    expect(names()).toEqual(["Pedido 1", "Pedido 2"]);

    act(() => vi.advanceTimersByTime(1000));
    expect(names()).toEqual(["Pedido 1"]);
  });

  it("o item que volta durante a saída entra de novo, sem duplicar", () => {
    const { rerender } = render(<Rows names={["Pedido 1", "Pedido 2"]} />);
    rerender(<Rows names={["Pedido 1"]} />);
    rerender(<Rows names={["Pedido 1", "Pedido 2"]} />);

    expect(names()).toEqual(["Pedido 1", "Pedido 2"]);
    expect(screen.getByTestId("Pedido 2")).toHaveAttribute("data-presence", "enter");
  });

  it("o item que sai fica na posição de antes, entre os vizinhos que ficam", () => {
    const { rerender } = render(<Rows names={["Pedido 1", "Pedido 2", "Pedido 3"]} />);
    rerender(<Rows names={["Pedido 1", "Pedido 3", "Pedido 4"]} />);
    expect(names()).toEqual(["Pedido 1", "Pedido 2", "Pedido 3", "Pedido 4"]);
  });
});

describe("PresenceList no movimento reduzido", () => {
  // O setup dos testes já zera as durações, como o tokens.css no movimento reduzido.
  it("o item novo aparece sem `enter`", () => {
    const { rerender } = render(<Rows names={["Pedido 1"]} />);
    rerender(<Rows names={["Pedido 1", "Pedido 2"]} />);
    expect(screen.getByTestId("Pedido 2")).not.toHaveAttribute("data-presence");
  });

  it("o item removido sai do DOM na hora", () => {
    const { rerender } = render(<Rows names={["Pedido 1", "Pedido 2"]} />);
    rerender(<Rows names={["Pedido 1"]} />);
    expect(names()).toEqual(["Pedido 1"]);
  });
});

describe("usePresenceItem", () => {
  it("fora de uma PresenceList não anima e repassa a ref", () => {
    const ref = { current: null as HTMLElement | null };
    function Lone() {
      const presence = usePresenceItem(ref);
      return <li {...presence}>Pedido solto</li>;
    }
    render(
      <ul>
        <Lone />
      </ul>,
    );
    expect(screen.getByRole("listitem")).not.toHaveAttribute("data-presence");
    expect(ref.current).toBe(screen.getByRole("listitem"));
  });
});
