import { describe, expect, it } from "vitest";

import {
  editMentions,
  findMentionQuery,
  formatMention,
  parseMentions,
  serializeMentions,
  type ParsedMentions,
} from "./mentions";

const ana = { trigger: "@", value: "ana", label: "Ana Lima" };

describe("parseMentions", () => {
  it("devolve o texto à vista e a posição de cada menção nele", () => {
    expect(parseMentions("Oi, @[Ana Lima](ana), veja isto")).toEqual({
      text: "Oi, @Ana Lima, veja isto",
      mentions: [{ ...ana, start: 4, end: 13 }],
    });
  });

  it("só lê os gatilhos pedidos: o que não está na lista fica como texto", () => {
    const value = "@[Ana Lima](ana) no #[Pedido 1042](1042)";
    expect(parseMentions(value).text).toBe("@Ana Lima no #[Pedido 1042](1042)");
    expect(parseMentions(value, { triggers: ["@", "#"] })).toEqual({
      text: "@Ana Lima no #Pedido 1042",
      mentions: [
        { ...ana, start: 0, end: 9 },
        { trigger: "#", value: "1042", label: "Pedido 1042", start: 13, end: 25 },
      ],
    });
  });

  it("vazio, nulo e texto sem menção passam como estão", () => {
    expect(parseMentions(undefined)).toEqual({ text: "", mentions: [] });
    expect(parseMentions(null)).toEqual({ text: "", mentions: [] });
    expect(parseMentions("ana@loja.example.com")).toEqual({
      text: "ana@loja.example.com",
      mentions: [],
    });
  });

  it("rótulo e valor com colchete, parêntese e barra voltam inteiros", () => {
    const odd = { trigger: "@", value: "a)b\\c", label: "Time [SP] \\ Sul" };
    const value = `Com ${formatMention(odd)}.`;
    expect(parseMentions(value)).toEqual({
      text: "Com @Time [SP] \\ Sul.",
      mentions: [{ ...odd, start: 4, end: 20 }],
    });
  });
});

describe("serializeMentions", () => {
  const round = (model: ParsedMentions, triggers = ["@"]) =>
    parseMentions(serializeMentions(model, triggers), { triggers });

  it("escreve cada menção com a marcação e o resto como texto", () => {
    const model = { text: "Oi, @Ana Lima!", mentions: [{ ...ana, start: 4, end: 13 }] };
    expect(serializeMentions(model, ["@"])).toBe("Oi, @[Ana Lima](ana)!");
    expect(round(model)).toEqual(model);
  });

  it("o texto digitado que parece menção volta como texto, com as barras que tinha", () => {
    for (const text of ["veja @[isto](ali)", "barra @\\[x](y) e @\\\\[z"]) {
      expect(round({ text, mentions: [] })).toEqual({ text, mentions: [] });
    }
  });
});

describe("editMentions", () => {
  // "Oi @Ana Lima, tudo bem?": a menção ocupa de 3 a 12.
  const before: ParsedMentions = {
    text: "Oi @Ana Lima, tudo bem?",
    mentions: [{ ...ana, start: 3, end: 12 }],
  };

  it("apagar uma letra da menção apaga a menção inteira e põe o cursor no lugar dela", () => {
    // Backspace com o cursor no fim da menção: some o "a" de "Lima".
    expect(editMentions(before, "Oi @Ana Lim, tudo bem?", 11)).toEqual({
      text: "Oi , tudo bem?",
      mentions: [],
      caret: 3,
    });
  });

  it("a letra repetida depois da menção não se confunde com a de dentro dela", () => {
    const tail: ParsedMentions = { text: "@Ana Limaa", mentions: [{ ...ana, start: 0, end: 9 }] };
    // Cursor no fim: saiu o "a" solto, a menção fica.
    expect(editMentions(tail, "@Ana Lima", 9)).toEqual({ ...tail, text: "@Ana Lima", caret: null });
    // Cursor depois de "@Ana Lim": saiu o "a" da menção, que vai inteira.
    expect(editMentions(tail, "@Ana Lima", 8)).toEqual({ text: "a", mentions: [], caret: 0 });
  });

  it("digitar no meio da menção a desfaz e mantém o texto", () => {
    expect(editMentions(before, "Oi @Ana xLima, tudo bem?", 9)).toEqual({
      text: "Oi @Ana xLima, tudo bem?",
      mentions: [],
      caret: null,
    });
  });

  it("digitar antes ou depois desloca a menção sem mexer nela", () => {
    expect(editMentions(before, "Olá, oi @Ana Lima, tudo bem?", 5).mentions).toEqual([
      { ...ana, start: 8, end: 17 },
    ]);
    expect(editMentions(before, "Oi @Ana Lima, tudo certo?", 24).mentions).toEqual([
      { ...ana, start: 3, end: 12 },
    ]);
    // Encostado no fim da menção: ela fica.
    expect(editMentions(before, "Oi @Ana Lima!, tudo bem?", 13).mentions).toEqual([
      { ...ana, start: 3, end: 12 },
    ]);
  });

  it("colar por cima de um trecho que pega parte da menção a desfaz", () => {
    // Selecionado "Lima, tudo" e colado "e todos".
    expect(editMentions(before, "Oi @Ana e todos bem?", 15)).toEqual({
      text: "Oi @Ana e todos bem?",
      mentions: [],
      caret: null,
    });
  });
});

describe("findMentionQuery", () => {
  const plain = (text: string): ParsedMentions => ({ text, mentions: [] });

  it("acha o gatilho no começo de uma palavra, com o texto até o cursor", () => {
    expect(findMentionQuery(plain("Oi @an"), 6, ["@"])).toEqual({
      trigger: "@",
      start: 3,
      text: "an",
    });
    expect(findMentionQuery(plain("@"), 1, ["@"])).toEqual({ trigger: "@", start: 0, text: "" });
    expect(findMentionQuery(plain("ver #10"), 7, ["@", "#"])?.trigger).toBe("#");
  });

  it("o gatilho no meio de uma palavra (um e-mail) não abre", () => {
    expect(findMentionQuery(plain("ana@loja"), 8, ["@"])).toBeNull();
  });

  it("espaço logo depois do gatilho, outra linha ou menção pronta no caminho não abrem", () => {
    expect(findMentionQuery(plain("Oi @ ana"), 8, ["@"])).toBeNull();
    expect(findMentionQuery(plain("@ana\nsegue"), 10, ["@"])).toBeNull();
    const done: ParsedMentions = { text: "@Ana Lima ok", mentions: [{ ...ana, start: 0, end: 9 }] };
    expect(findMentionQuery(done, 12, ["@"])).toBeNull();
  });

  it("a consulta pode ter espaço: quem fecha é a lista sem sugestão", () => {
    expect(findMentionQuery(plain("Oi @Ana Li"), 10, ["@"])?.text).toBe("Ana Li");
  });
});
