import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { describe, expect, it } from "vitest";

import { collectPieceViolations, describePieceContract, type RootProbe } from "./piece-contract";

const states = [{ part: "root", attr: "data-loading", when: "Em andamento." }] as const;

function Fixture({
  probe,
  rootProps = {},
  children,
}: {
  probe: RootProbe;
  rootProps?: Record<string, string>;
  children?: ReactNode;
}) {
  const { ref, ...rest } = probe;
  return (
    <section ref={ref as never} data-slot="order-card" {...rest} {...rootProps}>
      {children}
    </section>
  );
}

const base = {
  name: "OrderCard",
  slot: "order-card",
  parts: ["prependIcon", "title"],
  states,
  subpieceSlots: ["order-card-line", "button"],
} as const;

describePieceContract({
  ...base,
  render: (probe) => (
    <Fixture probe={probe} rootProps={{ "data-loading": "" }}>
      <span data-slot="order-card-prepend-icon" />
      <span data-slot="order-card-title" data-loading="" />
      <div data-slot="order-card-line" data-anything="x" />
      <div data-slot="button" data-variant="flat" />
    </Fixture>
  ),
});

describe("guarda de contrato: violações", () => {
  it("lista slot desconhecido, data-* fora de States e raiz sem props", () => {
    const violations = collectPieceViolations({
      ...base,
      render: (probe) => (
        <section data-testid={probe["data-testid"]} data-slot="order-card">
          <span data-slot="order-card-footer" />
          <span data-slot="order-card-title" data-mood="x" />
        </section>
      ),
    });
    const text = violations.join("\n");
    expect(text).toContain("o className não chegou");
    expect(text).toContain("a ref não aponta");
    expect(text).toContain("onPointerEnter foi chamado 0");
    expect(text).toContain('data-slot "order-card-footer"');
    expect(text).toContain("data-mood");
  });

  it("acusa o data-slot de um primitivo dentro da peça, sem o prefixo dela", () => {
    const violations = collectPieceViolations({
      ...base,
      render: (probe) => (
        <Fixture probe={probe}>
          <button type="button" data-slot="popover-trigger" />
          <span data-slot="order-card-title">
            <span data-slot="badge" />
          </span>
        </Fixture>
      ),
    });
    const text = violations.join("\n");
    expect(text).toContain('data-slot "popover-trigger" de fora dentro de "order-card"');
    expect(text).toContain('data-slot "badge" de fora dentro de "order-card-title"');
  });

  it("acusa o data-slot de fora na raiz de um portal da peça", () => {
    const violations = collectPieceViolations({
      ...base,
      render: (probe) => (
        <Fixture probe={probe}>
          {createPortal(<div data-slot="popover-content" />, document.body)}
        </Fixture>
      ),
    });
    expect(violations.join("\n")).toContain(
      'data-slot "popover-content" de fora dentro de "portal"',
    );
  });

  it("aceita internalSlots e internalAttrs", () => {
    const violations = collectPieceViolations({
      ...base,
      internalSlots: ["order-card-frame"],
      internalAttrs: ["data-order-id"],
      render: (probe) => (
        <Fixture probe={probe}>
          <span data-slot="order-card-frame" data-order-id="1" />
        </Fixture>
      ),
    });
    expect(violations).toEqual([]);
  });

  it("confere as fixtures extra", () => {
    const violations = collectPieceViolations({
      ...base,
      render: (probe) => <Fixture probe={probe} />,
      extra: [() => <div data-slot="order-card-empty" />],
    });
    expect(violations.join("\n")).toContain("extra[0]");
  });
});

describe("guarda de contrato: raiz e atributos do Base UI", () => {
  it("acha a raiz mesmo com irmãos antes dela", () => {
    const violations = collectPieceViolations({
      ...base,
      render: (probe) => (
        <>
          <div data-slot="toaster" />
          <Fixture probe={probe} />
        </>
      ),
    });
    expect(violations).toEqual([]);
  });

  it("reprova quando a sonda não existe", () => {
    const violations = collectPieceViolations({ ...base, render: () => <div /> });
    expect(violations.join("\n")).toContain("não existe");
  });

  it("aceita a opção root", () => {
    const violations = collectPieceViolations({
      ...base,
      root: () => document.querySelector<HTMLElement>('[data-testid="piece-contract-probe"]')!,
      render: (probe) => <Fixture probe={probe} />,
    });
    expect(violations).toEqual([]);
  });

  it("dispensa data-open do Base UI numa parte", () => {
    const violations = collectPieceViolations({
      ...base,
      render: (probe) => (
        <Fixture probe={probe}>
          <span data-slot="order-card-title" data-open="" />
        </Fixture>
      ),
    });
    expect(violations).toEqual([]);
  });

  it("dispensa as marcas data-base-ui-* e o data-type só na sentinela de foco", () => {
    const withGuard = collectPieceViolations({
      ...base,
      render: (probe) => (
        <Fixture probe={probe}>
          <span data-slot="order-card-title" data-base-ui-focusable="" data-rootownerid="r1" />
          <span data-base-ui-focus-guard="" data-type="outside" />
        </Fixture>
      ),
    });
    expect(withGuard).toEqual([]);

    const loose = collectPieceViolations({
      ...base,
      render: (probe) => (
        <Fixture probe={probe}>
          <span data-slot="order-card-title" data-type="ring" />
        </Fixture>
      ),
    });
    expect(loose.join("\n")).toContain("data-type");
  });
});
