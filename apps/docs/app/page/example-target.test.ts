import { describe, expect, it } from "vitest";

import { APP_HEIGHT, exampleFrameHeight, exampleTarget, FRAME_MIN_HEIGHT } from "./example-target";

describe("exampleFrameHeight", () => {
  it("o app na altura do conteúdo abre na de app e segue a medida, com teto e piso", () => {
    const content = { layout: "app", appHeight: "content" } as const;
    expect(exampleFrameHeight(content)).toBe(APP_HEIGHT);
    expect(exampleFrameHeight({ ...content, measured: 300 })).toBe(FRAME_MIN_HEIGHT);
    expect(exampleFrameHeight({ ...content, measured: 520 })).toBe(520);
    expect(exampleFrameHeight({ ...content, measured: 1800 })).toBe(APP_HEIGHT);
    expect(exampleFrameHeight({ ...content, measured: 520, height: 900 })).toBe(520);
  });

  it("o app que enche a tela fica na altura de app, qualquer que seja a medida", () => {
    expect(exampleFrameHeight({ layout: "app", appHeight: "fill" })).toBe(APP_HEIGHT);
    expect(exampleFrameHeight({ layout: "app", appHeight: "fill", measured: 300 })).toBe(
      APP_HEIGHT,
    );
    expect(exampleFrameHeight({ layout: "app", measured: 300 })).toBe(APP_HEIGHT);
  });

  it("os outros layouts seguem a medida, com piso, ou a altura fixa", () => {
    expect(exampleFrameHeight({ layout: "wide" })).toBe(FRAME_MIN_HEIGHT);
    expect(exampleFrameHeight({ layout: "inline", measured: 1200 })).toBe(1200);
    expect(exampleFrameHeight({ layout: "inline", measured: 1200, height: 500 })).toBe(500);
  });
});

describe("exampleTarget", () => {
  it("desenha na página na largura Desktop e no tema do site", () => {
    expect(
      exampleTarget({ layout: "inline", width: "desktop", theme: "light", site: "light" }),
    ).toBe("page");
    expect(exampleTarget({ layout: "wide", width: "desktop", theme: "dark", site: "dark" })).toBe(
      "page",
    );
  });

  it("vai para o iframe noutra largura ou noutro tema", () => {
    expect(exampleTarget({ layout: "wide", width: "mobile", theme: "light", site: "light" })).toBe(
      "frame",
    );
    expect(
      exampleTarget({ layout: "inline", width: "tablet", theme: "light", site: "light" }),
    ).toBe("frame");
    expect(
      exampleTarget({ layout: "inline", width: "desktop", theme: "dark", site: "light" }),
    ).toBe("frame");
  });

  it("a casca vai sempre para o iframe, mesmo em Desktop no tema do site", () => {
    expect(exampleTarget({ layout: "app", width: "desktop", theme: "light", site: "light" })).toBe(
      "frame",
    );
  });
});
