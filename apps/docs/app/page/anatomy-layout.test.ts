import { describe, expect, it } from "vitest";

import { fitZoom, placeMarkers, scaleBox, type Box, type PlacedMarker } from "./anatomy-layout";

const SIZE = 22;

const box = (left: number, top: number, width: number, height: number): Box => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

function overlaps(a: PlacedMarker, b: PlacedMarker): boolean {
  return a.x < b.x + SIZE && b.x < a.x + SIZE && a.y < b.y + SIZE && b.y < a.y + SIZE;
}

function anyOverlap(markers: PlacedMarker[]): string | undefined {
  for (let i = 0; i < markers.length; i += 1) {
    for (let j = i + 1; j < markers.length; j += 1) {
      if (overlaps(markers[i], markers[j])) return `${markers[i].part} × ${markers[j].part}`;
    }
  }
  return undefined;
}

const root = box(60, 60, 400, 40);

describe("placeMarkers", () => {
  it("põe a raiz no canto de cima à esquerda e cada parte fora da raiz, na ordem dada", () => {
    const markers = placeMarkers(root, [{ part: "icon", box: box(70, 70, 20, 20) }]);
    expect(markers.map((marker) => marker.part)).toEqual(["root", "icon"]);
    const [first, icon] = markers;
    expect(first.x + SIZE).toBeLessThanOrEqual(root.left);
    expect(first.y + SIZE).toBeLessThanOrEqual(root.top);
    // Fora da raiz: acima ou abaixo dela, sem tocar o contorno.
    expect(icon.y + SIZE <= root.top || icon.y >= root.bottom).toBe(true);
  });

  it("não sobrepõe números quando muitas partes ficam juntas", () => {
    const parts = Array.from({ length: 8 }, (_, index) => ({
      part: `p${index}`,
      box: box(64 + index * 6, 70, 12, 20),
    }));
    expect(anyOverlap(placeMarkers(root, parts))).toBeUndefined();
  });

  it("não cobre o número da raiz com o de uma parte colada à esquerda", () => {
    const parts = [
      { part: "a", box: box(61, 65, 10, 10) },
      { part: "b", box: box(60, 80, 2, 10) },
    ];
    expect(anyOverlap(placeMarkers(root, parts))).toBeUndefined();
  });

  it("liga cada número à parte por um fio que toca a caixa dela", () => {
    const part = box(200, 70, 20, 20);
    const [, marker] = placeMarkers(root, [{ part: "x", box: part }]);
    expect(marker.line?.x2).toBe(210);
    expect([part.top - 3, part.bottom + 3]).toContain(marker.line?.y2);
  });
});

describe("fitZoom", () => {
  // A largura que a peça e os números ocupam a partir da borda esquerda da
  // raiz, na escala dada (o que o quadro precisa ter).
  function widthAt(zoom: number, natural: Box, parts: { part: string; box: Box }[]): number {
    const markers = placeMarkers(
      scaleBox(natural, zoom),
      parts.map((item) => ({ ...item, box: scaleBox(item.box, zoom) })),
    );
    const right = Math.max(natural.right * zoom, ...markers.map((marker) => marker.x + SIZE));
    return right - natural.left * zoom;
  }

  const natural = box(0, 0, 300, 40);

  it("usa a escala máxima quando a peça cabe folgada", () => {
    expect(fitZoom(natural, [], 1000, 1.5)).toBe(1.5);
  });

  it("reduz a escala até a raiz caber na largura disponível", () => {
    const zoom = fitZoom(natural, [], 240, 1.5);
    expect(zoom).toBeCloseTo(0.8, 2);
  });

  // O laço de zoom: com as partes juntas na borda direita, os números
  // empurrados passam da raiz numa medida que não escala com a peça; medir,
  // escalar e medir de novo oscilava sem parar ("Maximum update depth").
  it("cabe a peça e os números empurrados para a direita, na maior escala possível", () => {
    const parts = Array.from({ length: 8 }, (_, index) => ({
      part: `p${index}`,
      box: box(250 + index * 5, 10, 4, 20),
    }));
    const available = 320;
    const zoom = fitZoom(natural, parts, available, 1.5);
    expect(zoom).toBeGreaterThan(0);
    expect(widthAt(zoom, natural, parts)).toBeLessThanOrEqual(available);
    expect(widthAt(zoom + 0.01, natural, parts)).toBeGreaterThan(available);
  });

  it("devolve 1 quando a raiz não tem largura (nada a escalar)", () => {
    expect(fitZoom(box(0, 0, 0, 0), [], 300, 1.5)).toBe(1);
  });
});
