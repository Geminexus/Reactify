import { describe, expect, it } from "vitest";

import { exampleTarget } from "./example-target";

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
