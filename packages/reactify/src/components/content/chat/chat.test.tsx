import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Chat, type ChatMessage } from "./chat";

const history: ChatMessage[] = [
  { id: "1", role: "user", content: "Onde está o pedido 1042?" },
  { id: "2", role: "assistant", content: "Saiu para entrega hoje cedo." },
];

const polite = () => document.querySelector('[data-kit-announcer="polite"]')?.textContent ?? "";
const assertive = () =>
  document.querySelector('[data-kit-announcer="assertive"]')?.textContent ?? "";
const field = () => screen.getByRole("textbox", { name: "Escreva uma mensagem" });

afterEach(() => {
  document.querySelectorAll("[data-kit-announcer]").forEach((region) => region.remove());
});

describe("Chat: composição", () => {
  it("Enter envia o texto sem espaços nas pontas, limpa o campo e mantém o foco", async () => {
    const onSend = vi.fn();
    render(<Chat messages={[]} onSend={onSend} />);
    await userEvent.type(field(), "  Bom dia{Enter}");
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onSend).toHaveBeenCalledWith("Bom dia", []);
    expect(field()).toHaveValue("");
    expect(field()).toHaveFocus();
  });

  it("Shift+Enter quebra a linha e o campo vazio não envia", async () => {
    const onSend = vi.fn();
    render(<Chat messages={[]} onSend={onSend} />);
    await userEvent.type(field(), "{Enter}");
    await userEvent.type(field(), "Linha 1{Shift>}{Enter}{/Shift}Linha 2");
    expect(onSend).not.toHaveBeenCalled();
    expect(field()).toHaveValue("Linha 1\nLinha 2");
    expect(screen.getByRole("button", { name: "Enviar" })).toBeEnabled();
  });

  it("com a resposta em curso, Enter não envia e o botão vira Parar", async () => {
    const onSend = vi.fn();
    const onStop = vi.fn();
    render(<Chat messages={history} onSend={onSend} onStop={onStop} busy />);
    await userEvent.type(field(), "Outra pergunta{Enter}");
    expect(onSend).not.toHaveBeenCalled();
    expect(field()).toHaveValue("Outra pergunta");
    await userEvent.click(screen.getByRole("button", { name: "Parar" }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("acima do limite, mostra o motivo e bloqueia o envio", async () => {
    const onSend = vi.fn();
    render(<Chat messages={[]} onSend={onSend} maxLength={5} />);
    await userEvent.type(field(), "Mensagem longa{Enter}");
    expect(onSend).not.toHaveBeenCalled();
    expect(field()).toBeInvalid();
    expect(field()).toHaveAccessibleDescription("Acima do limite de 5 caracteres");
  });

  it("os arquivos escolhidos vão no envio e saem pelo remover", async () => {
    const onSend = vi.fn();
    const { container } = render(<Chat messages={[]} onSend={onSend} attachments />);
    const picker = container.querySelector('input[type="file"]') as HTMLInputElement;
    const invoice = new File(["nota"], "nota-1042.pdf", { type: "application/pdf" });
    const photo = new File(["foto"], "caixa.jpg", { type: "image/jpeg" });
    await userEvent.upload(picker, [invoice, photo]);
    await userEvent.click(screen.getByRole("button", { name: "Remover caixa.jpg" }));
    // Só com arquivo, sem texto, já dá para enviar.
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(onSend).toHaveBeenCalledWith("", [invoice]);
    expect(screen.queryByText("nota-1042.pdf")).not.toBeInTheDocument();
  });

  it("sem onSend é só leitura; desabilitada com motivo, mostra o motivo", () => {
    const { rerender } = render(<Chat messages={history} />);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    rerender(<Chat messages={history} onSend={() => {}} disabled="Conversa encerrada" />);
    expect(field()).toBeDisabled();
    expect(field()).toHaveAccessibleDescription("Conversa encerrada");
  });
});

describe("Chat: lista", () => {
  it("é um registro com nome, e a região não fala por conta própria", () => {
    render(<Chat messages={history} label="Conversa com o suporte" />);
    const log = screen.getByRole("log");
    expect(log).toHaveAttribute("aria-live", "off");
    expect(screen.getByRole("region", { name: "Conversa com o suporte" })).toContainElement(log);
    expect(within(log).getByText("Onde está o pedido 1042?")).toBeInTheDocument();
  });

  it("a mensagem que falhou mostra o motivo e o Tentar de novo", async () => {
    const onRetry = vi.fn();
    const failed: ChatMessage = {
      id: "3",
      role: "user",
      content: "Quero trocar o endereço",
      status: "error",
      error: "Sem conexão.",
    };
    render(<Chat messages={[...history, failed]} onRetry={onRetry} />);
    expect(screen.getByText("Sem conexão.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(onRetry).toHaveBeenCalledWith(failed);
  });

  it("o vazio mostra as sugestões, e clicar envia o texto", async () => {
    const onSend = vi.fn();
    render(
      <Chat
        messages={[]}
        onSend={onSend}
        empty="Pergunte sobre um pedido."
        suggestions={["Onde está meu pedido?"]}
      />,
    );
    expect(screen.getByText("Pergunte sobre um pedido.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Onde está meu pedido?" }));
    expect(onSend).toHaveBeenCalledWith("Onde está meu pedido?", []);
  });

  it("as ações da mensagem rodam pelo rótulo, mesmo só com ícone", async () => {
    const onSelect = vi.fn();
    render(
      <Chat
        messages={history}
        messageActions={(message) =>
          message.role === "assistant"
            ? [{ id: "copy", label: "Copiar", icon: <svg aria-hidden />, onSelect }]
            : []
        }
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Copiar" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});

describe("Chat: anúncio ao leitor de tela", () => {
  it("não anuncia o histórico nem a mensagem da própria pessoa", () => {
    const { rerender } = render(<Chat messages={history} />);
    expect(polite()).toBe("");
    rerender(<Chat messages={[...history, { id: "3", role: "user", content: "Obrigado" }]} />);
    expect(polite()).toBe("");
  });

  it("anuncia a mensagem nova do outro lado, com o autor", () => {
    const { rerender } = render(<Chat messages={history} />);
    rerender(
      <Chat
        messages={[
          ...history,
          { id: "3", role: "assistant", content: "Chega até as 18h.", author: { name: "Renata" } },
        ]}
      />,
    );
    expect(polite()).toBe("Renata: Chega até as 18h.");
  });

  it("o stream não fala a cada pedaço: anuncia a resposta quando termina", () => {
    const stream = (content: string, done = false): ChatMessage[] => [
      ...history,
      { id: "3", role: "assistant", content, ...(done ? {} : { status: "streaming" as const }) },
    ];
    const { rerender } = render(<Chat messages={stream("")} />);
    rerender(<Chat messages={stream("O pedido")} />);
    rerender(<Chat messages={stream("O pedido chega")} />);
    expect(polite()).toBe("");
    rerender(<Chat messages={stream("O pedido chega amanhã.", true)} />);
    expect(polite()).toBe("Resposta: O pedido chega amanhã.");
  });

  it("o anúncio lê o texto, sem as marcas do Markdown", () => {
    const { rerender } = render(<Chat messages={history} />);
    rerender(
      <Chat
        messages={[
          ...history,
          { id: "3", role: "assistant", content: "Chega **amanhã**.\n\n- até as 18h\n- 2 caixas" },
        ]}
      />,
    );
    expect(polite()).toBe("Resposta: Chega amanhã. até as 18h 2 caixas");
  });

  it("a falha de envio é anunciada na hora", () => {
    const sending: ChatMessage = { id: "3", role: "user", content: "Oi", status: "sending" };
    const { rerender } = render(<Chat messages={[...history, sending]} />);
    rerender(<Chat messages={[...history, { ...sending, status: "error" }]} />);
    expect(assertive()).toBe("Não foi possível enviar a mensagem.");
  });

  it("anuncia uma vez que a resposta está sendo escrita", () => {
    const { rerender } = render(<Chat messages={history} onSend={() => {}} />);
    rerender(<Chat messages={history} onSend={() => {}} busy />);
    expect(polite()).toBe("Escrevendo a resposta");
  });
});
