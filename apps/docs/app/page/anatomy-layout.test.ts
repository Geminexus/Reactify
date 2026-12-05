import { describe, expect, it } from "vitest";

import { placeMarkers, type Box, type PlacedMarker } from "./anatomy-layout";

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
