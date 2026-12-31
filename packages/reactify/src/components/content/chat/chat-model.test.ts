import { describe, expect, it } from "vitest";

import { chatMessageText, chatRows, type ChatMessage } from "./chat-model";

const at = (day: number, hour: number) => new Date(2026, 11, day, hour, 0);

describe("chatRows", () => {
  it("agrupa mensagens seguidas do mesmo lado e do mesmo autor", () => {
    const messages: ChatMessage[] = [
      { id: "1", role: "user", content: "Oi" },
      { id: "2", role: "user", content: "Tudo bem?" },
      { id: "3", role: "assistant", content: "Olá", author: { name: "Renata" } },
      { id: "4", role: "assistant", content: "Posso ajudar?", author: { name: "Caio" } },
    ];
    expect(chatRows(messages).map((row) => [row.first, row.last])).toEqual([
      [true, false],
      [false, true],
      [true, true],
      [true, true],
    ]);
  });

  it("a troca de dia abre um grupo novo e marca o dia uma vez", () => {
    const messages: ChatMessage[] = [
      { id: "1", role: "user", content: "Oi", createdAt: at(28, 9) },
      { id: "2", role: "user", content: "Alguém?", createdAt: at(28, 10) },
      { id: "3", role: "user", content: "Bom dia", createdAt: at(29, 8) },
    ];
    const rows = chatRows(messages);
    expect(rows.map((row) => row.day?.getDate())).toEqual([28, undefined, 29]);
    expect(rows.map((row) => [row.first, row.last])).toEqual([
      [true, false],
      [false, true],
      [true, true],
    ]);
  });

  it("o recado do sistema nunca entra num grupo", () => {
    const messages: ChatMessage[] = [
      { id: "1", role: "system", content: "Renata entrou" },
      { id: "2", role: "system", content: "Caio entrou" },
    ];
    expect(chatRows(messages).every((row) => row.first && row.last)).toBe(true);
  });
});

describe("chatMessageText", () => {
  it("usa o textValue quando o conteúdo é um nó", () => {
    expect(chatMessageText({ id: "1", role: "assistant", content: "Olá" })).toBe("Olá");
    expect(
      chatMessageText({
        id: "1",
        role: "assistant",
        content: null,
        textValue: "Gráfico de vendas",
      }),
    ).toBe("Gráfico de vendas");
  });
});
