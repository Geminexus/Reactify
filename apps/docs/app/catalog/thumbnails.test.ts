import { createElement } from "react";
import { describe, expect, it } from "vitest";

import type { ComponentDoc } from "../doc/define";
import { resolveThumbnail } from "./catalog";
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

  it("manda ao membro sem miniatura própria uma referência à da página, sem repetir o HTML", () => {
    expect(thumbnails.TextareaField).toEqual({ ref: "TextField" });
  });

  it("tira os ids e as referências a eles: a miniatura repetida não duplica id na página", () => {
    const { Card } = catalogThumbnails([
      {
        name: "Card",
        thumbnail: createElement(
          "label",
          { id: "rotulo", htmlFor: "campo" },
          createElement("input", { id: "campo", "aria-describedby": "dica" }),
        ),
      },
    ]);
    expect(Card).toEqual({ html: "<label><input/></label>", scale: 1 });
  });

  it("tira os scripts da peça: a miniatura é estática e não muda depois de carregar", () => {
    const { SliderField } = catalogThumbnails([
      {
        name: "SliderField",
        thumbnail: createElement(
          "div",
          null,
          createElement("input", { type: "range" }),
          createElement("script", {
            dangerouslySetInnerHTML: { __html: "document.currentScript.remove()" },
          }),
        ),
      },
    ]);
    expect(SliderField).toEqual({ html: '<div><input type="range"/></div>', scale: 1 });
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
    const thumbnail = resolveThumbnail(
      catalogThumbnails([{ name: "Button", thumbnail: createElement("b", null, "Salvar") }]),
      "Button",
    );
    expect(thumbnail?.scale).toBe(1);
  });
});

describe("resolveThumbnail", () => {
  const thumbnails = catalogThumbnails([fields, { name: "Chip" }]);

  it("dá ao membro referido a miniatura da página", () => {
    expect(resolveThumbnail(thumbnails, "TextareaField")).toEqual({
      html: "<span>Página de campos</span>",
      scale: 0.5,
    });
  });

  it("devolve undefined à peça sem miniatura", () => {
    expect(resolveThumbnail(thumbnails, "Chip")).toBeUndefined();
  });
});
