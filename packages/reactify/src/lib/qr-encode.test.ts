import { describe, expect, it } from "vitest";

import { qrCodeMatrix, qrCodeSvg, qrMaxBytes, qrPath, type QrErrorLevel } from "./qr-encode";

// Cada linha da grade num hexadecimal (o bit mais alto é o módulo da esquerda).
const rowsOf = (modules: boolean[][]) =>
  modules.map((row) => BigInt(`0b${row.map((dark) => (dark ? 1 : 0)).join("")}`).toString(16));

/*
 * Vetores de referência, gravados em 2026-12-31. Como foram conferidos, fora
 * do repositório (num diretório descartável, com as libs `jsqr`,
 * `@zxing/library` e `qrcode`):
 * - cada uma destas três grades foi lida de volta pelo jsQR e pelo ZXing, e é
 *   igual, módulo a módulo, à da lib `qrcode` em modo byte no nível M;
 * - a comparação com a `qrcode` (com a máscara do kit forçada nela) cobriu as
 *   40 versões nos quatro níveis: 160 grades, todas iguais. O jsQR leu 159
 *   delas; a que ele não leu (versão 23, nível L) foi lida pelo ZXing.
 * A escolha da máscara difere da `qrcode` em algumas entradas (a conta da
 * penalidade dela não é a mesma); as duas grades leem.
 */
const vectors: { value: string; version: number; mask: number; rows: string[] }[] = [
  {
    value: "Pedido 1042",
    version: 1,
    mask: 2,
    // prettier-ignore
    rows: ["1fc87f","104b41","175e5d","17545d","17595d","105641","1fd57f","1800","17c27c","dab1d","f51ae","1d0b2c","16e9e0","1d3e","1fca26","10581f","1756d1","175db0","175d0c","10442c","1fd5c2"],
  },
  {
    value: "https://loja.example.com/pedidos/1042?origem=etiqueta",
    version: 4,
    mask: 2,
    // prettier-ignore
    rows: ["1fcd1727f","104434d41","175063e5d","17510665d","175677b5d","105a4cc41","1fd55557f","1b11c00","17c0c877c","43c9ef6f","78e9cd4","1e03bdddf","374715bb","1424af6c7","1f76798de","1e06e18d4","1aff685b9","5bc17a6d","57374d34","9d31b7f","67626798","1482bba65","12e4418f6","150891e26","15c34c5fa","171f117","1fc268b56","105cacf1f","175cb15fb","17556f69f","1754f9e64","104aa0c54","1fda797aa"],
  },
  {
    // Acento e emoji: o valor vai em UTF-8.
    value: "Entrega às 16h20 na portaria: não tocar a campainha ☕",
    version: 4,
    mask: 2,
    // prettier-ignore
    rows: ["1fcf43f7f","104134041","175160d5d","17592c55d","175bf7a5d","105484541","1fd55557f","1914900","17c18a47c","102f96b69","1c57f5901","a9dacdef","8ee585b8","e3c2f345","f4d3881a","148b6391e","b62ea1f2","113b5370c","f6decc17","188d0ff8d","14ed665bb","1eb333ec8","13f14d12a","10b0d49c6","10cb9a1f1","179bf15","1fc774b52","1056ecb1c","175fa45f0","175b23977","175931944","10443480c","1fd6e814a"],
  },
];

describe("qrCodeMatrix", () => {
  it.each(vectors)("gera a grade de referência de $value", ({ value, version, mask, rows }) => {
    const matrix = qrCodeMatrix(value, { level: "M" });
    expect(matrix.version).toBe(version);
    expect(matrix.mask).toBe(mask);
    expect(matrix.size).toBe(version * 4 + 17);
    expect(rowsOf(matrix.modules)).toEqual(rows);
  });

  it("o padrão é o nível M", () => {
    expect(qrCodeMatrix("Pedido 1042").level).toBe("M");
  });

  it("mais correção de erro pede uma versão igual ou maior", () => {
    const value = "https://loja.example.com/pedidos/1042?origem=etiqueta";
    const versions = (["L", "M", "Q", "H"] as const).map(
      (level) => qrCodeMatrix(value, { level }).version,
    );
    expect(versions).toEqual([3, 4, 5, 6]);
  });

  it.each(Object.entries(qrMaxBytes) as [QrErrorLevel, number][])(
    "no nível %s cabem %i bytes, na versão 40, e um a mais não cabe",
    (level, max) => {
      expect(qrCodeMatrix("a".repeat(max), { level }).version).toBe(40);
      expect(() => qrCodeMatrix("a".repeat(max + 1), { level })).toThrow(RangeError);
    },
  );

  it("conta em bytes de UTF-8, não em caracteres", () => {
    // "ã" ocupa dois bytes: 1166 deles passam dos 2331 do nível M.
    expect(() => qrCodeMatrix("ã".repeat(1165))).not.toThrow();
    expect(() => qrCodeMatrix("ã".repeat(1166))).toThrow(/2332 bytes/);
  });

  it("valor vazio lança, dizendo o que passar", () => {
    expect(() => qrCodeMatrix("")).toThrow(/vazio/);
  });
});

describe("qrPath e qrCodeSvg", () => {
  it("junta a corrida de módulos num retângulo só, deslocada pela margem", () => {
    const matrix = qrCodeMatrix("Pedido 1042");
    const path = qrPath(matrix, 4);
    // A primeira linha começa pelos 7 módulos do localizador.
    expect(path.startsWith("M4 4h7v1h-7z")).toBe(true);
    // A área pintada é a soma dos módulos escuros.
    const painted = [...path.matchAll(/h(\d+)v1/g)].reduce((sum, run) => sum + Number(run[1]), 0);
    expect(painted).toBe(matrix.modules.flat().filter(Boolean).length);
  });

  it("o SVG traz o fundo, um traçado só e a área com a margem", () => {
    const svg = qrCodeSvg("Pedido 1042", { size: 512, margin: 2, color: "#102040" });
    expect(svg).toContain('width="512"');
    expect(svg).toContain('viewBox="0 0 25 25"');
    expect(svg).toContain('fill="#102040"');
    expect(svg.match(/<path/g)).toHaveLength(1);
  });
});
