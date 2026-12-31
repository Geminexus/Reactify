import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Faq } from "./faq";

const items = [
  { id: "prazo", question: "Qual o prazo de entrega?", answer: "Até 5 dias úteis." },
  { id: "troca", question: "Como peço uma troca?", answer: "Pelo pedido, em até 30 dias." },
  { id: "frete", question: "O frete é grátis?", answer: "Acima de R$ 200 em pedidos." },
];

afterEach(() => {
  window.location.hash = "";
  vi.restoreAllMocks();
});

describe("Faq", () => {
  it("o título é o h2 e cada pergunta, um botão dentro de um h3; abrir uma fecha a outra", async () => {
    const onValueChange = vi.fn();
    render(<Faq title="Perguntas frequentes" items={items} onValueChange={onValueChange} />);
    expect(screen.getByRole("heading", { level: 2, name: "Perguntas frequentes" })).toBeVisible();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
    const first = screen.getByRole("button", { name: "Qual o prazo de entrega?" });
    const second = screen.getByRole("button", { name: "Como peço uma troca?" });
    await userEvent.click(first);
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("prazo");
    await userEvent.click(second);
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(second).toHaveAttribute("aria-expanded", "true");
  });

  it("a busca filtra pelas perguntas e pelas respostas, sem acento, e avisa quando não acha", async () => {
    render(<Faq searchable items={items} />);
    const search = screen.getByRole("textbox", { name: "Buscar nas perguntas" });
    await userEvent.type(search, "gratis");
    expect(screen.getByRole("button", { name: "O frete é grátis?" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Como peço uma troca?" })).toBeNull();
    await userEvent.clear(search);
    // O texto da resposta também conta.
    await userEvent.type(search, "30 dias");
    expect(screen.getByRole("button", { name: "Como peço uma troca?" })).toBeVisible();
    await userEvent.clear(search);
    await userEvent.type(search, "boleto");
    expect(screen.getByRole("status")).toHaveTextContent("Nada encontrado.");
  });

  it("o link direto abre a pergunta, ao montar e ao trocar o #", () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      callback(0);
      return 0;
    });
    const scrolled: string[] = [];
    Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
      scrolled.push(this.id);
    };
    window.location.hash = "#faq-troca";
    render(<Faq items={items} />);
    expect(screen.getByRole("button", { name: "Como peço uma troca?" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(scrolled).toEqual(["faq-troca"]);
    act(() => {
      window.location.hash = "#faq-frete";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.getByRole("button", { name: "O frete é grátis?" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    // O `#` de outra coisa da página não mexe na lista.
    act(() => {
      window.location.hash = "#precos";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.getByRole("button", { name: "O frete é grátis?" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("os dados estruturados levam só texto, com o que fecharia a tag escapado", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(
      <Faq
        structuredData
        items={[
          { id: "a", question: "Aceita </script><b>cartão</b>?", answer: "Sim & sem juros." },
          {
            id: "b",
            question: <em>Tem nota fiscal?</em>,
            questionText: "Tem nota fiscal?",
            answer: <strong>Sempre.</strong>,
            answerText: "Sempre.",
          },
          { id: "c", question: "Sem texto?", answer: <span>Só o nó.</span> },
        ]}
      />,
    );
    const script = container.querySelector('script[type="application/ld+json"]');
    const raw = script?.innerHTML ?? "";
    expect(raw).not.toContain("<");
    expect(raw).not.toContain("&");
    const data = JSON.parse(raw) as {
      "@type": string;
      mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>;
    };
    expect(data["@type"]).toBe("FAQPage");
    expect(data.mainEntity.map((entry) => entry.name)).toEqual([
      "Aceita </script><b>cartão</b>?",
      "Tem nota fiscal?",
    ]);
    expect(data.mainEntity[0].acceptedAnswer.text).toBe("Sim & sem juros.");
    // A resposta em nó sem `answerText` fica de fora, com aviso.
    expect(error).toHaveBeenCalledWith(expect.stringContaining('a pergunta "c"'));
  });
});
