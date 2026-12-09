import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { collectPieceViolations, type PieceContract, type RootProbe } from "./piece-contract";

/**
 * A guarda de contrato (`describePieceContract`) para os campos. O campo
 * difere da peça comum na raiz: a `ref` vai ao controle (o foco no primeiro
 * erro do `Controller` e do `FormBuilder` usa), e o campo não repassa props
 * nativas nem eventos à raiz (a config ocupa os nomes: `onChange`,
 * `defaultValue`, `placeholder`). Da raiz, a guarda confere só o
 * `className`; as checagens de `data-slot` e `data-*` valem inteiras.
 *
 * A raiz é o primeiro `Field` da moldura (`data-slot="field"`) do documento.
 */
export interface FieldContract extends Omit<PieceContract, "render" | "root"> {
  /** A fixture: espalhe só o `className` da sonda no campo. */
  render: (probe: Pick<RootProbe, "className">) => ReturnType<PieceContract["render"]>;
}

// As checagens da raiz que o campo não cumpre de propósito (ver acima).
const fieldRootExceptions = [
  "raiz: a ref não aponta para a raiz",
  "raiz: onPointerEnter foi chamado",
];

export function describeFieldContract(contract: FieldContract): void {
  describe(`${contract.name}: contrato de peça (campo)`, () => {
    afterEach(cleanup);
    it("className na raiz, data-slot e data-* seguem o contrato", () => {
      const violations = collectPieceViolations({
        ...contract,
        render: (probe) => contract.render({ className: probe.className }),
        root: () => document.querySelector<HTMLElement>('[data-slot="field"]') as HTMLElement,
      }).filter((violation) => !fieldRootExceptions.some((skip) => violation.startsWith(skip)));
      expect(violations, violations.join("\n")).toEqual([]);
    });
  });
}
