import { describe, expect, it } from "vitest";

import { errorKind } from "./error-detail";

describe("errorKind", () => {
  it.each([
    [{ status: 401 }, "unauthorized"],
    [{ status: 403 }, "forbidden"],
    [{ status: 404 }, "notFound"],
    [{ status: 500 }, "server"],
    [{ status: 503 }, "server"],
    [{ status: 422 }, "unknown"],
    [{ problem: { status: 404 } }, "notFound"],
    [{ problem: { status: 502 } }, "server"],
    [{ status: 0 }, "network"],
    [{ code: "ERR_NETWORK" }, "network"],
    [new TypeError("Failed to fetch"), "network"],
    [new TypeError("Failed to fetch"), "network"],
    [new TypeError("NetworkError when attempting to fetch resource."), "network"],
    [new TypeError("Load failed"), "network"],
    [new TypeError("x is undefined"), "unknown"],
    [new Error("boom"), "unknown"],
    [{}, "unknown"],
    ["texto", "unknown"],
    [null, "unknown"],
    [undefined, "unknown"],
  ])("classifica %j como %s", (error, kind) => {
    expect(errorKind(error, { online: true })).toBe(kind);
  });

  it("sem status e sem conexão é offline", () => {
    expect(errorKind(new TypeError("Failed to fetch"), { online: false })).toBe("offline");
    expect(errorKind({ code: "ERR_NETWORK" }, { online: false })).toBe("offline");
    expect(errorKind({ status: 0 }, { online: false })).toBe("offline");
  });

  it("com status, o offline não vale", () => {
    expect(errorKind({ status: 500 }, { online: false })).toBe("server");
    expect(errorKind({ status: 404 }, { online: false })).toBe("notFound");
  });

  it("sem opção, lê navigator.onLine", () => {
    const original = Object.getOwnPropertyDescriptor(navigator, "onLine");
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    try {
      expect(errorKind(new TypeError("Failed to fetch"))).toBe("offline");
    } finally {
      if (original) Object.defineProperty(navigator, "onLine", original);
      else Reflect.deleteProperty(navigator, "onLine");
    }
    expect(errorKind(new TypeError("Failed to fetch"))).toBe("network");
  });
});
