import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SaveBar } from "./save-bar";

function setup(props: { dirty: boolean; saving?: boolean }) {
  const onSave = vi.fn();
  const onDiscard = vi.fn();
  render(<SaveBar {...props} onSave={onSave} onDiscard={onDiscard} />);
  return { onSave, onDiscard };
}

describe("SaveBar", () => {
  it("sem alteração pendente, não desenha nada", () => {
    setup({ dirty: false });

    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("com alteração pendente, mostra a região nomeada, o texto e os botões", () => {
    setup({ dirty: true });

    const region = screen.getByRole("region", { name: "Alterações não salvas" });
    expect(region).toHaveTextContent("Há alterações não salvas.");
    expect(screen.getByRole("button", { name: "Descartar" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument();
  });

  it("Salvar chama onSave e Descartar chama onDiscard", async () => {
    const user = userEvent.setup();
    const { onSave, onDiscard } = setup({ dirty: true });

    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onDiscard).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Descartar" }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });

  it("salvando, o Descartar fica desabilitado e o Salvar não envia de novo", async () => {
    const user = userEvent.setup();
    const { onSave, onDiscard } = setup({ dirty: true, saving: true });

    expect(screen.getByRole("button", { name: "Descartar" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /Salvar|Salvando/ }));
    await user.click(screen.getByRole("button", { name: "Descartar" }));
    expect(onSave).not.toHaveBeenCalled();
    expect(onDiscard).not.toHaveBeenCalled();
  });

  it("onSave que devolve Promise mostra salvando até terminar", async () => {
    const user = userEvent.setup();
    let finish!: () => void;
    const onSave = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(<SaveBar dirty onSave={onSave} onDiscard={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(screen.getByRole("button", { name: "Salvar" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Descartar" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(onSave).toHaveBeenCalledTimes(1);

    await act(async () => finish());

    expect(screen.getByRole("button", { name: "Salvar" })).not.toHaveAttribute("aria-busy");
    expect(screen.getByRole("button", { name: "Descartar" })).toBeEnabled();
  });

  it("slots.text troca o texto e a região continua nomeada", () => {
    render(
      <SaveBar
        dirty
        onSave={vi.fn()}
        onDiscard={vi.fn()}
        slots={{ text: <span>3 campos alterados</span> }}
      />,
    );

    const region = screen.getByRole("region", { name: "Alterações não salvas" });
    expect(region).toHaveTextContent("3 campos alterados");
    expect(region).not.toHaveTextContent("Há alterações não salvas.");
  });

  it("slots.save em função recebe o estado de salvando e o padrão", () => {
    render(
      <SaveBar
        dirty
        saving
        onSave={vi.fn()}
        onDiscard={vi.fn()}
        slots={{
          save: ({ saving }, renderDefault) => (
            <div data-testid="wrap" data-saving={String(saving)}>
              {renderDefault()}
            </div>
          ),
        }}
      />,
    );

    expect(screen.getByTestId("wrap")).toHaveAttribute("data-saving", "true");
  });

  it("classNames chegam às partes e className à raiz", () => {
    render(
      <SaveBar
        dirty
        onSave={vi.fn()}
        onDiscard={vi.fn()}
        className="custom-root"
        classNames={{ text: "custom-text", discard: "custom-discard", save: "custom-save" }}
        data-testid="bar"
      />,
    );

    expect(screen.getByTestId("bar")).toHaveClass("custom-root");
    expect(screen.getByText("Há alterações não salvas.")).toHaveClass("custom-text");
    expect(screen.getByRole("button", { name: "Descartar" })).toHaveClass("custom-discard");
    expect(screen.getByRole("button", { name: "Salvar" })).toHaveClass("custom-save");
  });
});
