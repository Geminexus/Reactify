import { describe, expect, it } from "vitest";

import { gutterClass } from "./page-gutter";
import { cn } from "./utils";

describe("gutterClass", () => {
  it("o px do app vence o das calhas", () => {
    expect(cn(gutterClass, "px-0")).not.toContain("px-(--page-gutter)");
    expect(cn(gutterClass, "px-0")).toContain("px-0");
    const md = cn(gutterClass, "md:px-6");
    expect(md).toContain("md:px-6");
    expect(md).toContain("px-(--page-gutter)");
  });
});
