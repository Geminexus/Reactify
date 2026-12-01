import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Chip } from "./chip";

describe("Chip com fechar", () => {
  it("o botão de fechar tem o nome das mensagens do kit e chama onClose uma vez", async () => {
    const onClose = vi.fn();
    render(
      <Chip closable onClose={onClose}>
        Status: ativo
      </Chip>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Remover" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closeLabel troca o nome do botão de fechar", () => {
    render(
      <Chip closable closeLabel="Remover filtro Status" onClose={() => {}}>
        Status: ativo
      </Chip>,
    );

    expect(screen.getByRole("button", { name: "Remover filtro Status" })).toBeInTheDocument();
  });

  it("sem closable não há botão", () => {
    render(<Chip onClose={() => {}}>Status: ativo</Chip>);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
