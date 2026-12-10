import { describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  emptyReason,
  hiddenScrolls,
  isStable,
  notesOf,
  shotName,
  staleTilesOf,
  staticFileOf,
  tilesOf,
} from "./shots.mjs";

describe("shotName", () => {
  it("vira o caminho da página em slug, com largura e tema", () => {
    expect(shotName("/componentes/page", 390, "dark")).toBe("componentes-page--390-dark.png");
    expect(shotName("/comecar/receitas/detalhe/", 1440, "light")).toBe(
      "comecar-receitas-detalhe--1440-light.png",
    );
  });

  it("chama a raiz de inicio e numera os cortes", () => {
    expect(shotName("/", 820, "light")).toBe("inicio--820-light.png");
    expect(shotName("/estilos/cor", 390, "dark", 2)).toBe("estilos-cor--390-dark-p2.png");
  });

  it("marca o degrau de tamanho no nome, sem pisar na captura padrão", () => {
    expect(shotName("/componentes/chip", 390, "light", undefined, "x-large")).toBe(
      "componentes-chip--390-light-x-large.png",
    );
    expect(shotName("/componentes/chip", 390, "light", 2, "x-large")).toBe(
      "componentes-chip--390-light-x-large-p2.png",
    );
  });
});

describe("staleTilesOf", () => {
  it("acha as telas antigas da mesma página, largura e tema, e só elas", () => {
    const files = [
      "componentes-card--390-light.png",
      "componentes-card--390-light-p1.png",
      "componentes-card--390-light-p12.png",
      "componentes-card--390-dark-p1.png",
      "componentes-card--820-light-p1.png",
      "componentes-card-grid--390-light-p1.png",
      "x-componentes-card--390-light-p1.png",
    ];
    expect(staleTilesOf(files, "/componentes/card", 390, "light")).toEqual([
      "componentes-card--390-light-p1.png",
      "componentes-card--390-light-p12.png",
    ]);
  });
});

describe("tilesOf", () => {
  it("não corta página de até três telas", () => {
    expect(tilesOf(2700, 900)).toEqual([]);
  });

  it("corta em telas, com a última do tamanho que sobra", () => {
    expect(tilesOf(2000, 600)).toEqual([
      { y: 0, height: 600 },
      { y: 600, height: 600 },
      { y: 1200, height: 600 },
      { y: 1800, height: 200 },
    ]);
  });
});

describe("notesOf", () => {
  const clean = { status: 200, overflowX: 0, doubleScroll: 0, errors: [] };

  it("captura limpa não tem nota", () => {
    expect(notesOf(clean)).toEqual([]);
  });

  it("acusa rolagem dupla, lateral, HTTP e console", () => {
    const notes = notesOf({ status: 404, overflowX: 12, doubleScroll: 3299, errors: ["boom"] });
    expect(notes).toEqual([
      "HTTP 404",
      "rolagem lateral de 12px",
      "o documento rola 3299px além da janela junto com o main (rolagem dupla)",
      "1 erro(s) no console: boom",
    ]);
  });
});

describe("notesOf com cortes", () => {
  it("lista até três cortes e conta o resto", () => {
    const notes = notesOf({
      status: 200,
      overflowX: 0,
      doubleScroll: 0,
      errors: [],
      clips: ['a "1" (2px)', 'b "2" (3px)', 'c "3" (4px)', 'd "4" (5px)'],
    });
    expect(notes).toEqual(['4 corte(s): a "1" (2px); b "2" (3px); c "3" (4px)…']);
  });
});

describe("notesOf com contêiner sem largura", () => {
  it("acusa o contêiner encolhido, que não corta nem rola", () => {
    const notes = notesOf({
      status: 200,
      overflowX: 0,
      doubleScroll: 0,
      errors: [],
      collapses: ['div "Pedido #1042" (0px)'],
    });
    expect(notes).toEqual(['1 contêiner(es) sem largura: div "Pedido #1042" (0px)']);
  });
});

describe("notesOf com página vazia, miniatura e rolagem sem sinal", () => {
  const clean = { status: 200, overflowX: 0, doubleScroll: 0, errors: [] };

  it("acusa cada um com o motivo", () => {
    const notes = notesOf({
      ...clean,
      empty: "0 caractere(s) de texto e 0px de altura no conteúdo (mínimo 80 e 200px)",
      thumbnails: ["Tabs (21px)"],
      hiddenScrolls: ['div "Pedido Cliente Total" (120px)'],
    });
    expect(notes).toEqual([
      "página vazia: 0 caractere(s) de texto e 0px de altura no conteúdo (mínimo 80 e 200px)",
      "1 miniatura(s) estouram o quadro: Tabs (21px)",
      '1 rolagem(ns) lateral(is) sem sinal (conteúdo escondido sem esmaecimento, barra nem botão): div "Pedido Cliente Total" (120px)',
    ]);
  });
});

describe("hiddenScrolls", () => {
  // Monta o DOM mínimo que a função lê: a raiz (moldura) com os atributos de
  // ponta e o trilho que rola, com as classes, a máscara e o `--scroll-fade-*`
  // computados. As variáveis são registradas no CSS: valem 0px em todo
  // elemento, nunca "".
  function run({ rootAttrs, mask, fades, classes = ["scroll-fade-x", "scroll-fade-edges"] }) {
    const root = {
      parentElement: null,
      hasAttribute: (name) => rootAttrs.includes(name),
      style: { maskImage: "none", getPropertyValue: () => "" },
    };
    const track = {
      parentElement: root,
      clientWidth: 100,
      scrollWidth: 300,
      tagName: "DIV",
      textContent: "Entrega agendada",
      hasAttribute: () => false,
      getClientRects: () => [{}],
      getAttribute: () => "button-toggle-track",
      classList: classes,
      style: {
        maskImage: mask,
        overflowX: "auto",
        scrollbarWidth: "none",
        getPropertyValue: (name) => fades[name] ?? "",
      },
    };
    const saved = { document: globalThis.document, getComputedStyle: globalThis.getComputedStyle };
    globalThis.document = {
      scrollingElement: root,
      querySelectorAll: () => [track],
    };
    globalThis.getComputedStyle = (node) => node.style;
    try {
      return hiddenScrolls();
    } finally {
      globalThis.document = saved.document;
      globalThis.getComputedStyle = saved.getComputedStyle;
    }
  }
  const gradient = "linear-gradient(to right, transparent, black)";
  const closed = {
    "--scroll-fade-s": "0px",
    "--scroll-fade-e": "0px",
    "--scroll-fade-t": "0px",
    "--scroll-fade-b": "0px",
  };

  it("acusa a máscara com esmaecimento de 0px, mesmo com o atributo na raiz", () => {
    const found = run({ rootAttrs: ["data-scroll-end"], mask: gradient, fades: closed });
    expect(found).toHaveLength(1);
  });

  it("aceita a máscara com uma das pontas esmaecida", () => {
    const found = run({
      rootAttrs: ["data-scroll-end"],
      mask: gradient,
      fades: { ...closed, "--scroll-fade-e": "24px" },
    });
    expect(found).toEqual([]);
  });

  it("aceita a máscara que não é do scroll-fade: não dá para medir, vale como sinal", () => {
    expect(run({ rootAttrs: [], mask: gradient, fades: closed, classes: ["mask-fade"] })).toEqual(
      [],
    );
  });

  it("aceita a marca de ponta quando não há máscara", () => {
    expect(
      run({ rootAttrs: ["data-scroll-end"], mask: "none", fades: closed, classes: [] }),
    ).toEqual([]);
  });
});

describe("emptyReason", () => {
  it("reprova a página do site sem texto ou sem altura", () => {
    expect(emptyReason("/componentes/card", { text: 0, height: 0, visible: 0 })).toMatch(
      /^0 caractere\(s\) de texto e 0px/,
    );
    expect(emptyReason("/componentes/card", { text: 5000, height: 120, visible: 9 })).toMatch(
      /120px de altura/,
    );
    expect(emptyReason("/componentes/card", { text: 5000, height: 3000, visible: 9 })).toBe(
      undefined,
    );
  });

  it("no exemplo isolado, basta um elemento visível", () => {
    expect(emptyReason("/_exemplo/card-vazio", { text: 0, height: 40, visible: 1 })).toBe(
      undefined,
    );
    expect(emptyReason("/_exemplo/card-vazio", { text: 0, height: 0, visible: 0 })).toMatch(
      /nenhum elemento visível/,
    );
  });
});

describe("isStable", () => {
  it("pede duas respostas 200 seguidas; o 504 zera", () => {
    expect(isStable([200])).toBe(false);
    expect(isStable([504, 200])).toBe(false);
    expect(isStable([200, 504, 200, 200])).toBe(true);
    expect(isStable([200, 200, 504])).toBe(false);
  });
});

describe("staticFileOf", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "shots-static-"));
  mkdirSync(path.join(dir, "componentes", "card"), { recursive: true });
  writeFileSync(path.join(dir, "index.html"), "<html></html>");
  writeFileSync(path.join(dir, "componentes", "card", "index.html"), "<html></html>");
  writeFileSync(path.join(dir, "componentes.data"), "x");

  it("acha o arquivo ou o index.html da rota", () => {
    expect(staticFileOf(dir, "/")).toBe(path.join(dir, "index.html"));
    expect(staticFileOf(dir, "/componentes/card")).toBe(
      path.join(dir, "componentes", "card", "index.html"),
    );
    expect(staticFileOf(dir, "/componentes.data")).toBe(path.join(dir, "componentes.data"));
  });

  it("não sai da pasta nem inventa arquivo", () => {
    expect(staticFileOf(dir, "/../../etc/passwd")).toBe(undefined);
    expect(staticFileOf(dir, "/nada")).toBe(undefined);
  });
});
