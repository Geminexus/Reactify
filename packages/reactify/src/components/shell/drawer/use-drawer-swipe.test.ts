import { describe, expect, it } from "vitest";

import { swipeIntent, swipeShouldOpen } from "./use-drawer-swipe";

describe("gesto de abrir a drawer", () => {
  it("só começa no horizontal claro, no sentido que abre; vertical e contrário cancelam", () => {
    expect(swipeIntent(6, 2, 1)).toBe("pending");
    expect(swipeIntent(20, 4, 1)).toBe("open");
    expect(swipeIntent(-20, 4, -1)).toBe("open");
    expect(swipeIntent(-20, 4, 1)).toBe("cancel");
    expect(swipeIntent(16, 14, 1)).toBe("cancel");
  });

  it("ao soltar, abre passada a fração da largura ou num arrasto rápido", () => {
    expect(swipeShouldOpen(130, 300, 0.1)).toBe(true);
    expect(swipeShouldOpen(60, 300, 0.8)).toBe(true);
    expect(swipeShouldOpen(60, 300, 0.1)).toBe(false);
  });
});
