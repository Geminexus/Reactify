import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useShallowStable } from "./use-shallow-stable";

function stableAcross<T>(first: T, second: T): boolean {
  const { result, rerender } = renderHook(({ value }) => useShallowStable(value), {
    initialProps: { value: first },
  });
  const before = result.current;
  rerender({ value: second });
  return result.current === before;
}

describe("useShallowStable", () => {
  it("objeto aninhado inline e igual mantém a referência", () => {
    expect(stableAcross({ Button: { variant: "flat" } }, { Button: { variant: "flat" } })).toBe(
      true,
    );
  });

  it("array e elemento React inline e iguais mantêm a referência", () => {
    expect(stableAcross({ list: [1, { a: 2 }] }, { list: [1, { a: 2 }] })).toBe(true);
    expect(
      stableAcross(
        {
          icon: (
            <svg className="a">
              <path d="M0" />
            </svg>
          ),
        },
        {
          icon: (
            <svg className="a">
              <path d="M0" />
            </svg>
          ),
        },
      ),
    ).toBe(true);
  });

  it("valor diferente, em qualquer nível, troca a referência", () => {
    expect(stableAcross({ Button: { variant: "flat" } }, { Button: { variant: "tonal" } })).toBe(
      false,
    );
    expect(stableAcross({ list: [1] }, { list: [1, 2] })).toBe(false);
  });

  it("função inline compara por identidade", () => {
    expect(stableAcross({ onClick: () => {} }, { onClick: () => {} })).toBe(false);
    const fn = () => {};
    expect(stableAcross({ onClick: fn }, { onClick: fn })).toBe(true);
  });
});
