import { createElement } from "react";
import { describe, expect, it } from "vitest";

import type { ComponentDoc } from "../doc/define";
import { catalogThumbnails } from "./thumbnails";

type ThumbnailDoc = Parameters<typeof catalogThumbnails>[0][number];

const example = {} as ComponentDoc["guide"]["examples"][number]["example"];

const fields: ThumbnailDoc = {
  name: "TextField",
  thumbnail: createElement("span", null, "Página de campos"),
  thumbnailScale: 0.5,
  members: [
    {
      name: "NumberField",
      text: "Número.",
      example,
      thumbnail: createElement("span", null, "Campo de número"),
      thumbnailScale: 0.75,
    },
    { name: "TextareaField", text: "Texto longo.", example },
  ],
};

describe("catalogThumbnails", () => {
  const thumbnails = catalogThumbnails([fields, { name: "Chip" }]);

  it("desenha a miniatura da página em HTML, com a escala dela", () => {
    expect(thumbnails.TextField).toEqual({
      html: "<span>Página de campos</span>",
      scale: 0.5,
    });
  });

  it("usa a miniatura própria do membro, quando ele tem", () => {
    expect(thumbnails.NumberField).toEqual({ html: "<span>Campo de número</span>", scale: 0.75 });
  });

  it("usa a da página no membro sem miniatura própria", () => {
    expect(thumbnails.TextareaField).toEqual(thumbnails.TextField);
  });

  it("deixa de fora a página sem miniatura (o cartão mostra o nome)", () => {
    expect(thumbnails).not.toHaveProperty("Chip");
  });

  it("lança quando a miniatura tem link, dizendo a peça (o cartão já é um link)", () => {
    expect(() =>
      catalogThumbnails([
        { name: "BottomNav", thumbnail: createElement("a", { href: "/pedidos" }, "Pedidos") },
      ]),
    ).toThrow(/"BottomNav" tem um link/);
  });

  it("lança quando a miniatura tem um h1 (a página já tem o dela)", () => {
    expect(() =>
      catalogThumbnails([{ name: "Page", thumbnail: createElement("h1", null, "Pedidos") }]),
    ).toThrow(/"Page" tem um <h1>/);
  });

  it("usa a escala 1 quando a página não diz outra", () => {
    const [thumbnail] = Object.values(
      catalogThumbnails([{ name: "Button", thumbnail: createElement("b", null, "Salvar") }]),
    );
    expect(thumbnail.scale).toBe(1);
  });
});
