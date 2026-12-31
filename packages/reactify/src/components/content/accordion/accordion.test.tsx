import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Accordion, AccordionItem } from "./accordion";

const items = [
  { id: "prazo", title: "Qual o prazo de entrega?", content: "Até 5 dias úteis." },
  { id: "troca", title: "Como peço uma troca?", content: "Pelo pedido, em até 30 dias." },
];

function header(name: string) {
  return screen.getByRole("button", { name });
}

describe("Accordion", () => {
  it("abrir um item fecha o outro, e o app recebe o id (ou null)", async () => {
    const onValueChange = vi.fn();
    render(<Accordion items={items} onValueChange={onValueChange} />);

    await userEvent.click(header("Qual o prazo de entrega?"));
    expect(header("Qual o prazo de entrega?")).toHaveAttribute("aria-expanded", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("prazo");

    await userEvent.click(header("Como peço uma troca?"));
    expect(header("Qual o prazo de entrega?")).toHaveAttribute("aria-expanded", "false");
    expect(onValueChange).toHaveBeenLastCalledWith("troca");

    await userEvent.click(header("Como peço uma troca?"));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("multiple mantém vários abertos e entrega a lista", async () => {
    const onValueChange = vi.fn();
    render(
      <Accordion multiple items={items} defaultValue={["prazo"]} onValueChange={onValueChange} />,
    );

    await userEvent.click(header("Como peço uma troca?"));

    expect(header("Qual o prazo de entrega?")).toHaveAttribute("aria-expanded", "true");
    expect(header("Como peço uma troca?")).toHaveAttribute("aria-expanded", "true");
    expect(onValueChange).toHaveBeenLastCalledWith(["prazo", "troca"]);
  });

  it("o conteúdo em função fecha o próprio item", async () => {
    render(
      <Accordion defaultValue="endereco">
        <AccordionItem id="endereco" title="Endereço de entrega">
          {({ close }) => (
            <button type="button" onClick={close}>
              Concluir
            </button>
          )}
        </AccordionItem>
      </Accordion>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Concluir" }));

    expect(header("Endereço de entrega")).toHaveAttribute("aria-expanded", "false");
  });

  it("controlado com o id de um item (e com a lista escrita no uso) abre esse item", () => {
    const { rerender } = render(<Accordion items={items} value="prazo" />);
    // O app troca o valor: o acordeão desenha de novo com o mesmo texto de fora.
    rerender(<Accordion items={items} value="troca" />);
    expect(header("Como peço uma troca?")).toHaveAttribute("aria-expanded", "true");
    rerender(<Accordion items={items} multiple value={["prazo", "troca"]} />);
    expect(header("Qual o prazo de entrega?")).toHaveAttribute("aria-expanded", "true");
    expect(header("Como peço uma troca?")).toHaveAttribute("aria-expanded", "true");
  });

  it("controlado: sem o app aceitar, o item não abre", async () => {
    render(<Accordion items={items} value={null} />);

    await userEvent.click(header("Qual o prazo de entrega?"));

    expect(header("Qual o prazo de entrega?")).toHaveAttribute("aria-expanded", "false");
  });
});
