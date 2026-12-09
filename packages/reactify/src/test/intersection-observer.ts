import { act } from "@testing-library/react";
import { vi } from "vitest";

export interface FakeIntersectionObserver {
  callback: IntersectionObserverCallback;
  root: Element | Document | null;
  rootMargin: string;
  thresholds: number[];
  targets: Set<Element>;
  disconnected: boolean;
}

/**
 * `IntersectionObserver` falso: guarda cada instância (com as opções e os
 * alvos) e entrega, a cada `intersect(alvo, visível)`, a entrada aos
 * observers que observam o alvo. Desfaça com `vi.unstubAllGlobals()`.
 */
export function stubIntersectionObserver() {
  const observers: FakeIntersectionObserver[] = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      private fake: FakeIntersectionObserver;
      constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit = {}) {
        const threshold = options.threshold ?? 0;
        this.fake = {
          callback,
          root: options.root ?? null,
          rootMargin: options.rootMargin ?? "0px",
          thresholds: Array.isArray(threshold) ? threshold : [threshold],
          targets: new Set(),
          disconnected: false,
        };
        observers.push(this.fake);
      }
      observe(target: Element) {
        this.fake.targets.add(target);
      }
      unobserve(target: Element) {
        this.fake.targets.delete(target);
      }
      disconnect() {
        this.fake.targets.clear();
        this.fake.disconnected = true;
      }
    },
  );
  const intersect = (target: Element, visible: boolean, ratio = visible ? 1 : 0) => {
    for (const fake of observers) {
      if (!fake.targets.has(target)) continue;
      const entry = {
        target,
        isIntersecting: visible,
        intersectionRatio: ratio,
      } as IntersectionObserverEntry;
      act(() => fake.callback([entry], {} as IntersectionObserver));
    }
  };
  /** Os observers com o alvo, ainda ativos. */
  const observing = (target: Element) => observers.filter((fake) => fake.targets.has(target));
  return { observers, intersect, observing };
}
