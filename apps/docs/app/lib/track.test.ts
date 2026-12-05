import { describe, expect, it } from "vitest";

import { track } from "./track";

type Settled = Promise<unknown> & { status?: string; value?: unknown; reason?: unknown };

describe("track", () => {
  it("guarda o valor da promessa cumprida", async () => {
    const tracked = track(Promise.resolve("pedido")) as Settled;
    await tracked;
    expect(tracked.status).toBe("fulfilled");
    expect(tracked.value).toBe("pedido");
  });

  // O `use` do React lança `reason`: sem ele, o `ErrorBoundary` recebe `undefined`.
  it("guarda o motivo da rejeição", async () => {
    const error = new Error("exemplo sem arquivo");
    const tracked = track(Promise.reject(error)) as Settled;
    await tracked.catch(() => {});
    expect(tracked.status).toBe("rejected");
    expect(tracked.reason).toBe(error);
  });
});
