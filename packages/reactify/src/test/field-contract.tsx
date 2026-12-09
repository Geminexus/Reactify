import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { collectPieceViolations, type PieceContract } from "./piece-contract";

/**
 * A guarda de contrato (`describePieceContract`) para os campos. O campo
 * difere da peça comum só na `ref`: ela vai ao controle (o foco no primeiro
 * erro do `Controller` e do `FormBuilder` usa), não à raiz. O resto da raiz
 * (`className`, props nativas e eventos) e as checagens de `data-slot` e
 * `data-*` valem inteiros.
 */
export function describeFieldContract(contract: PieceContract): void {
  describe(`${contract.name}: contrato de peça (campo)`, () => {
    afterEach(cleanup);
    it("raiz (menos a ref, que vai ao controle), data-slot e data-* seguem o contrato", () => {
      const violations = collectPieceViolations(contract).filter(
        (violation) => !violation.startsWith("raiz: a ref não aponta para a raiz"),
      );
      expect(violations, violations.join("\n")).toEqual([]);
    });
  });
}
