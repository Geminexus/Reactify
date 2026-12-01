import { beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { CommandPalette } from "./command-palette";
import { KitProvider } from "../../../lib/kit-provider";

beforeAll(() => {
  // O cmdk rola o item selecionado para a vista; o jsdom não implementa.
  Element.prototype.scrollIntoView = vi.fn();
});

describe("CommandPalette", () => {
  it("filtra por texto, executa a ação escolhida e fecha; ação oculta não aparece", async () => {
    const onRun = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <CommandPalette
        open
        onOpenChange={onOpenChange}
        groups={[
          {
            label: "Agentes",
            items: [
              { id: "run", label: "Executar agente", onSelect: onRun },
              { id: "new", label: "Criar agente", onSelect: vi.fn() },
              { id: "secret", label: "Ação restrita", show: false, onSelect: vi.fn() },
            ],
          },
        ]}
      />,
    );

    expect(screen.queryByRole("option", { name: "Ação restrita" })).not.toBeInTheDocument();
    await userEvent.type(screen.getByRole("combobox"), "executar");
    expect(screen.queryByRole("option", { name: "Criar agente" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("option", { name: "Executar agente" }));
    expect(onRun).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("Ctrl+K alterna a abertura", async () => {
    const onOpenChange = vi.fn();
    render(<CommandPalette open={false} onOpenChange={onOpenChange} groups={[]} />);

    await userEvent.keyboard("{Control>}k{/Control}");
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("ignora tecla repetida, campo de texto, defaultPrevented e shortcut desligado", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <>
        <textarea aria-label="Notas" />
        <CommandPalette open={false} onOpenChange={onOpenChange} groups={[]} />
      </>,
    );

    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true, repeat: true });
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Notas" }), { key: "k", ctrlKey: true });
    const prevented = new KeyboardEvent("keydown", {
      key: "k",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    prevented.preventDefault();
    document.body.dispatchEvent(prevented);
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender(
      <CommandPalette open={false} onOpenChange={onOpenChange} groups={[]} shortcut={false} />,
    );
    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("comando com href navega pelo link do KitProvider ao teclar Enter e fecha", async () => {
    const onNavigate = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <KitProvider
        linkRenderer={(href, children, props) => (
          <a
            href={href}
            {...props}
            onClick={(event) => {
              event.preventDefault();
              onNavigate(href);
            }}
          >
            {children}
          </a>
        )}
      >
        <CommandPalette
          open
          onOpenChange={onOpenChange}
          groups={[
            {
              label: "Ir para",
              items: [{ id: "runs", label: "Execuções", href: "/execucoes" }],
            },
          ]}
        />
      </KitProvider>,
    );

    await userEvent.type(screen.getByRole("combobox"), "exec{Enter}");

    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith("/execucoes");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
