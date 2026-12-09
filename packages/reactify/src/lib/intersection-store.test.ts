import { afterEach, describe, expect, it, vi } from "vitest";

import { observeIntersection } from "./intersection-store";
import { stubIntersectionObserver } from "../test/intersection-observer";

afterEach(() => {
  vi.unstubAllGlobals();
});

const element = () => document.createElement("div");

describe("store de interseção", () => {
  it("dois alvos com as mesmas opções dividem um observer; outras opções, outro", () => {
    const { observers } = stubIntersectionObserver();
    const first = element();
    const second = element();
    const third = element();

    const stops = [
      observeIntersection(first, () => {}, { rootMargin: "0px 0px 50% 0px" }),
      observeIntersection(second, () => {}, { rootMargin: "0px 0px 50% 0px" }),
      observeIntersection(third, () => {}, { rootMargin: "0px", threshold: 0.5 }),
    ];

    expect(observers).toHaveLength(2);
    expect([...observers[0]!.targets]).toEqual([first, second]);
    expect(observers[1]!.thresholds).toEqual([0.5]);
    for (const stop of stops) stop();
  });

  it("o último a sair desconecta, e a próxima assinatura cria outro observer", () => {
    const { observers } = stubIntersectionObserver();
    const first = element();
    const second = element();
    const stopFirst = observeIntersection(first, () => {});
    const stopSecond = observeIntersection(second, () => {});

    stopFirst();
    expect(observers[0]!.disconnected).toBe(false);
    stopSecond();
    expect(observers[0]!.disconnected).toBe(true);

    const stop = observeIntersection(first, () => {});
    expect(observers).toHaveLength(2);
    stop();
  });

  it("o erro de um callback não cala os outros e sobe no fim", () => {
    const { intersect } = stubIntersectionObserver();
    const target = element();
    const after = vi.fn();
    const stopFailing = observeIntersection(target, () => {
      throw new Error("falhou");
    });
    const stopAfter = observeIntersection(target, after);

    expect(() => intersect(target, true)).toThrow("falhou");
    expect(after).toHaveBeenCalledTimes(1);
    stopFailing();
    stopAfter();
  });

  it("sem IntersectionObserver (servidor), não faz nada", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const stop = observeIntersection(element(), () => {});
    expect(stop).not.toThrow();
  });
});
