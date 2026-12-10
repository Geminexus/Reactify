import { cleanup, fireEvent, render } from "@testing-library/react";
import { createRef, type ReactElement, type RefObject } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { StateAttribute } from "../lib/customization";

/**
 * Guarda genérica do contrato de peça (K1). Cada peça cria um
 * `<arquivo>.contract.test.tsx` ao lado e chama `describePieceContract`.
 *
 * Três checagens, com todas as violações numa mensagem só:
 * 1. a raiz recebe props nativas e eventos (`className`, `ref`, `onPointerEnter`);
 * 2. todo `data-slot` da peça é a raiz, uma parte (`${slot}-${kebab(parte)}`)
 *    ou está em `internalSlots`; e o `data-slot` de fora (de um primitivo,
 *    como `popover-trigger`) logo dentro de um elemento da peça é uma subpeça
 *    declarada em `subpieceSlots` ou está em `internalSlots`: a peça que expõe
 *    o elemento de um primitivo põe o próprio prefixo nele;
 * 3. todo `data-*` de um elemento da peça é estado (`states`) ou está em
 *    `internalAttrs`.
 */

/** A sonda: o que a fixture espalha na raiz da peça. */
export interface RootProbe {
  "data-testid": string;
  className: string;
  onPointerEnter: () => void;
  ref: RefObject<HTMLElement | null>;
}

export interface PieceContract {
  name: string;
  /** O `data-slot` da raiz (interno); a peça é dona dos que começam por `${slot}-`. */
  slot: string;
  parts: readonly string[];
  states?: readonly StateAttribute[];
  /** `data-slot` da peça que não é parte (moldura interna). Cada um com o porquê num comentário. */
  internalSlots?: readonly string[];
  /** `data-*` da peça que não é estado (chave interna, como `data-nav-id`). */
  internalAttrs?: readonly string[];
  /** Prefixos de `data-slot` das subpeças: elementos delas ficam para a guarda delas. */
  subpieceSlots?: readonly string[];
  /** A fixture mínima e rica (estados visíveis), com `probe` espalhado na raiz. */
  render: (probe: RootProbe) => ReactElement;
  /** Outras fixtures, só para as checagens 2 e 3 (estados que não convivem: carregando, vazio). */
  extra?: ReadonlyArray<() => ReactElement>;
  /** Acha a raiz em portal (Dialog, Popover). Padrão: o elemento do `data-testid` da sonda. */
  root?: () => HTMLElement;
}

export const PROBE_ID = "piece-contract-probe";
const PROBE_CLASS = "piece-contract-probe-class";

// Atributos que o Base UI escreve sozinho: não são estado nosso, a menos que
// a peça os liste nos `states` (aí contam como dela).
const BASE_UI_ATTRS = new Set([
  "data-open",
  "data-closed",
  "data-popup-open",
  "data-panel-open",
  "data-highlighted",
  "data-starting-style",
  "data-ending-style",
  "data-side",
  "data-align",
  "data-orientation",
  "data-pressed",
  "data-checked",
  "data-unchecked",
  "data-focused",
  "data-dirty",
  "data-touched",
  "data-valid",
  "data-invalid",
  "data-filled",
  "data-instant",
  "data-anchor-hidden",
  "data-transitioning",
  "data-activation-direction",
  // Dono da árvore do menu, seta do tooltip sem centro, gatilho desabilitado
  // do tooltip, grupo de toggles múltiplo, item ativo do composite e direção
  // do gesto da gaveta: marcas do Base UI que as peças repetiam nos contratos.
  "data-rootownerid",
  "data-uncentered",
  "data-trigger-disabled",
  "data-multiple",
  "data-composite-item-active",
  "data-swipe-direction",
]);

/**
 * Molduras internas de `lib/` que várias peças usam, sem partes nem estado: a
 * casa do ícone (`IconSlot`) e o traço do carregando (`LoadingBorder`). O
 * ajuste delas é pela parte da peça em volta.
 */
const SHARED_SLOTS = new Set(["icon-slot", "loading-border"]);

/** Toda marca `data-base-ui-*` (foco, portal, inércia, gatilhos) é do Base UI. */
const BASE_UI_PREFIX = "data-base-ui-";

/**
 * Atributo do Base UI só junto de outro: o `data-type` ("inside"/"outside")
 * das sentinelas de foco (`data-base-ui-focus-guard`). Fora delas, um
 * `data-type` é da peça (o `Progress` o tem nos estados).
 */
function isBaseUiAttr(el: Element, attr: string): boolean {
  if (BASE_UI_ATTRS.has(attr) || attr.startsWith(BASE_UI_PREFIX)) return true;
  return attr === "data-type" && el.hasAttribute("data-base-ui-focus-guard");
}

function kebab(part: string): string {
  return part.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

/** O prefixo mais longo entre os conhecidos que "é dono" do `data-slot`, ou `undefined`. */
function ownerOf(dataSlot: string, prefixes: readonly string[]): string | undefined {
  let best: string | undefined;
  for (const prefix of prefixes) {
    const matches = dataSlot === prefix || dataSlot.startsWith(`${prefix}-`);
    if (matches && (best === undefined || prefix.length > best.length)) best = prefix;
  }
  return best;
}

function createProbe(): { probe: RootProbe; pointerEnter: ReturnType<typeof vi.fn> } {
  const pointerEnter = vi.fn();
  const probe: RootProbe = {
    "data-testid": PROBE_ID,
    className: PROBE_CLASS,
    onPointerEnter: pointerEnter,
    ref: createRef<HTMLElement>(),
  };
  return { probe, pointerEnter };
}

/**
 * Checagens 2 e 3 sobre o que está no documento agora. Exportada para a peça
 * que desenha depois de um `await` (o `Markdown`, com o renderizador sob
 * demanda): renderize, espere, e chame `checkSlotsAndAttrs(contrato, "rótulo")`;
 * o resultado vazio é a peça em ordem.
 */
export function checkSlotsAndAttrs(
  contract: Pick<
    PieceContract,
    "slot" | "parts" | "states" | "internalSlots" | "internalAttrs" | "subpieceSlots"
  >,
  label: string,
  /** O contêiner do `render`: o que fica fora dele é portal da peça. */
  container?: Element,
): string[] {
  const violations: string[] = [];
  const subpieces = contract.subpieceSlots ?? [];
  const prefixes = [contract.slot, ...subpieces];
  const allowedSlots = new Set([
    contract.slot,
    ...contract.parts.map((part) => `${contract.slot}-${kebab(part)}`),
    ...(contract.internalSlots ?? []),
  ]);
  const allowedAttrs = new Set([
    ...(contract.states ?? []).map((state) => state.attr as string),
    ...(contract.internalAttrs ?? []),
  ]);
  const owned = (dataSlot: string | null) =>
    dataSlot !== null && ownerOf(dataSlot, prefixes) === contract.slot;

  for (const el of document.body.querySelectorAll<HTMLElement>("*")) {
    const dataSlot = el.getAttribute("data-slot");
    if (owned(dataSlot) && !allowedSlots.has(dataSlot as string)) {
      violations.push(
        `${label}: data-slot "${dataSlot}" não é a raiz, nem parte (${contract.slot}-<parte>), nem está em internalSlots`,
      );
    }
    if (
      dataSlot !== null &&
      !allowedSlots.has(dataSlot) &&
      !SHARED_SLOTS.has(dataSlot) &&
      !ownerOf(dataSlot, prefixes)
    ) {
      // O `data-slot` de fora logo dentro da peça: um primitivo exposto sem o
      // prefixo da peça, ou uma subpeça do kit não declarada.
      const host = el.parentElement?.closest("[data-slot]")?.getAttribute("data-slot") ?? null;
      // Sem `data-slot` acima e fora do contêiner do `render`: a raiz de um
      // portal (o painel do popover, o fundo do diálogo), que também é da peça.
      const inPortal = host === null && container !== undefined && !container.contains(el);
      if (inPortal || owned(host)) {
        violations.push(
          `${label}: data-slot "${dataSlot}" de fora dentro de "${host ?? "portal"}": ponha o prefixo ` +
            `${contract.slot}- (parte ou internalSlots) ou declare a subpeça em subpieceSlots`,
        );
      }
    }
    const closest = el.closest("[data-slot]")?.getAttribute("data-slot") ?? null;
    if (!owned(closest)) continue;
    for (const attr of el.getAttributeNames()) {
      if (!attr.startsWith("data-") || attr === "data-slot") continue;
      if (attr === "data-testid" || allowedAttrs.has(attr) || isBaseUiAttr(el, attr)) continue;
      violations.push(
        `${label}: ${attr} em <${el.tagName.toLowerCase()} data-slot="${closest}"> não está em States nem em internalAttrs`,
      );
    }
  }
  return [...new Set(violations)];
}

/** Roda as três checagens e devolve as violações (vazio quando a peça cumpre o contrato). */
export function collectPieceViolations(contract: PieceContract): string[] {
  const violations: string[] = [];

  // 1. Raiz
  const { probe, pointerEnter } = createProbe();
  const { container } = render(contract.render(probe));
  const root = contract.root
    ? contract.root()
    : document.querySelector<HTMLElement>(`[data-testid="${PROBE_ID}"]`);
  if (!root) {
    violations.push(
      "raiz: o elemento da sonda (data-testid) não existe; espalhe o `probe` na raiz da peça",
    );
  } else {
    if (!root.classList.contains(PROBE_CLASS)) violations.push("raiz: o className não chegou");
    if (probe.ref.current !== root) violations.push("raiz: a ref não aponta para a raiz");
    fireEvent.pointerEnter(root);
    if (pointerEnter.mock.calls.length !== 1) {
      violations.push(
        `raiz: onPointerEnter foi chamado ${pointerEnter.mock.calls.length} vez(es), esperado 1`,
      );
    }
  }

  // 2 e 3. data-slot e data-*
  violations.push(...checkSlotsAndAttrs(contract, "fixture", container));
  cleanup();
  (contract.extra ?? []).forEach((make, index) => {
    const extra = render(make());
    violations.push(...checkSlotsAndAttrs(contract, `extra[${index}]`, extra.container));
    cleanup();
  });

  return violations;
}

/**
 * Registra o `describe` da guarda para uma peça. Falha com a lista inteira de
 * violações, uma por linha.
 */
export function describePieceContract(contract: PieceContract): void {
  describe(`${contract.name}: contrato de peça`, () => {
    afterEach(cleanup);
    it("raiz, data-slot e data-* seguem o contrato", () => {
      const violations = collectPieceViolations(contract);
      expect(violations, violations.join("\n")).toEqual([]);
    });
  });
}
