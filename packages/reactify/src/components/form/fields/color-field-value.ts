import { useState, type RefObject } from "react";

import type { ColorSwatch } from "../field-types";
import { isKitTone } from "../../../foundations/vocabulary";
import {
  formatColor,
  hsvaToRgba,
  parseColor,
  rgbaToHsva,
  type ColorFormat,
  type HsvaColor,
  type RgbaColor,
} from "../../../lib/color";
import { useKit } from "../../../lib/kit-provider";
import { solidColor } from "../../../lib/solid-color";
import type { ColorFieldConfig } from "./color-field";

// A paleta lida, a escrita do valor e o estado de edição do `ColorFieldRenderer`. Interno.

/** Uma cor da paleta já lida: o valor, o nome e a tinta que a amostra usa. */
export interface Swatch {
  value: string;
  label: string;
  /** A cor CSS que pinta a amostra (o sólido do tom, ou a cor como veio). */
  paint: string;
  /** A cor em partes, quando o texto é hex, `rgb()` ou `hsl()`. */
  rgba: RgbaColor | undefined;
}

export function readSwatches(swatches: readonly ColorSwatch[] | undefined): Swatch[] {
  return (swatches ?? []).map((swatch) => {
    const value = typeof swatch === "string" ? swatch : swatch.value;
    const label = typeof swatch === "string" ? swatch : swatch.label;
    const paint = isKitTone(value) ? solidColor(value) : value;
    return { value, label, paint, rgba: parseColor(value) };
  });
}

/** Como o valor é escrito: a notação e se leva a transparência. */
export interface Writing {
  format: ColorFormat;
  alpha: boolean;
}

export const write = (rgba: RgbaColor, writing: Writing) =>
  formatColor(writing.alpha ? rgba : { ...rgba, a: 1 }, writing.format, { alpha: writing.alpha });

/** A cor da paleta que o texto diz: a mesma cor em partes, ou o mesmo texto sem caixa. */
export function findSwatch(swatches: readonly Swatch[], text: string): Swatch | undefined {
  const wanted = text.trim().toLowerCase();
  const rgba = parseColor(text);
  const key = rgba && formatColor(rgba, "hex", { alpha: true });
  return swatches.find(
    (swatch) =>
      swatch.value.toLowerCase() === wanted ||
      swatch.label.toLowerCase() === wanted ||
      (key !== undefined &&
        swatch.rgba !== undefined &&
        formatColor(swatch.rgba, "hex", { alpha: true }) === key),
  );
}

/**
 * A cor de uma tinta CSS qualquer (`var(--primary)`, `oklch(...)`, um nome),
 * lida do navegador: o elemento resolve a variável e o canvas a converte para
 * vermelho, verde e azul. Sem canvas (teste, servidor), `undefined`.
 */
export function resolvePaint(paint: string, host: Element | null): RgbaColor | undefined {
  if (!host || typeof document === "undefined") return undefined;
  const probe = document.createElement("span");
  probe.style.color = paint;
  host.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  const direct = parseColor(computed);
  if (direct) return direct;
  try {
    const context = document.createElement("canvas").getContext("2d");
    if (!context || !computed) return undefined;
    context.fillStyle = computed;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return { r: r!, g: g!, b: b!, a: a! / 255 };
  } catch {
    return undefined;
  }
}

// O ponto de partida do painel sem valor: um azul médio, só para o marcador
// ter onde ficar. Nada vai ao formulário até a pessoa mexer.
export const START: HsvaColor = { h: 220, s: 0.75, v: 0.85, a: 1 };

interface ColorValueOptions {
  config: ColorFieldConfig;
  value: unknown;
  onChange: (value: string | undefined) => void;
  readonly: boolean | undefined;
  disabled: boolean | undefined;
  /** A moldura do campo: onde a tinta que só o navegador lê (`var(--x)`) é resolvida. */
  anchor: RefObject<HTMLDivElement | null>;
}

/**
 * O valor do campo de cor em edição: o texto digitado, a posição do painel
 * (matiz, saturação, brilho), o aberto, o erro do texto e o que cada gesto
 * põe no formulário.
 */
export function useColorValue({
  config,
  value,
  onChange,
  readonly,
  disabled,
  anchor,
}: ColorValueOptions) {
  const { messages } = useKit();
  const writing: Writing = { format: config.format ?? "hex", alpha: config.alpha === true };
  const swatches = readSwatches(config.swatches);
  const paletteOnly = config.swatchesOnly === true && swatches.length > 0;
  const stored = value === undefined || value === null || value === "" ? undefined : String(value);
  const rgba = stored === undefined ? undefined : parseColor(stored);
  const storedSwatch = stored === undefined ? undefined : findSwatch(swatches, stored);
  // Texto que não é cor nem cor da paleta (digitado e deixado, ou vindo de fora).
  const invalidValue =
    stored !== undefined && (paletteOnly ? !storedSwatch : !rgba && !storedSwatch);

  const [draft, setDraft] = useState<string | null>(null);
  const [typedError, setTypedError] = useState<string>();
  const [hsva, setHsva] = useState<HsvaColor>(() => (rgba ? rgbaToHsva(rgba) : START));
  // O valor que este campo pôs no formulário por último: valor que muda sem
  // ter vindo daqui (`form.reset`, o app) tira o texto em edição e reposiciona
  // o painel. O que veio daqui mantém o matiz do painel (o cinza não tem matiz).
  const [emitted, setEmitted] = useState(stored);
  const [seen, setSeen] = useState(stored);
  if (seen !== stored) {
    setSeen(stored);
    if (stored !== emitted) {
      setDraft(null);
      setTypedError(undefined);
      if (rgba) setHsva(rgbaToHsva(rgba));
    }
  }

  const [open, setOpen] = useState(() => !!config.defaultOpen && !readonly && !disabled);

  const emit = (next: string | undefined) => {
    if (next === stored) return;
    setEmitted(next);
    onChange(next);
  };

  /** O texto como valor: a cor no `format`, ou a cor da paleta; `undefined` se não serve. */
  const normalize = (text: string): string | undefined => {
    if (paletteOnly) return findSwatch(swatches, text)?.value;
    const parsed = parseColor(text);
    return parsed ? write(parsed, writing) : findSwatch(swatches, text)?.value;
  };

  const type = (text: string) => {
    setDraft(text);
    setTypedError(undefined);
    if (text.trim() === "") {
      emit(undefined);
      return;
    }
    const parsed = paletteOnly ? undefined : parseColor(text);
    if (parsed) setHsva(rgbaToHsva(parsed));
    emit(normalize(text) ?? text);
  };

  const leave = () => {
    if (draft === null) return;
    if (draft.trim() === "") {
      setDraft(null);
      return;
    }
    const next = normalize(draft);
    if (next === undefined) {
      setTypedError(paletteOnly ? messages.colorNotInSwatches : messages.colorInvalid);
      return;
    }
    setDraft(null);
    emit(next);
  };

  const reset = () => {
    setDraft(null);
    setTypedError(undefined);
  };

  /** O painel mexeu: a cor nova vai ao valor e o texto em edição sai. */
  const pickHsva = (next: HsvaColor) => {
    setHsva(next);
    reset();
    emit(write(hsvaToRgba(next), writing));
  };

  const pickSwatch = (swatch: Swatch) => {
    reset();
    // Só a paleta: o valor é a cor como foi escrita. Com a área livre, a cor
    // vai no `format` do campo; a tinta que só o navegador sabe ler
    // (`var(--x)`, um tom do kit) é resolvida na hora.
    const resolved = paletteOnly
      ? undefined
      : (swatch.rgba ?? resolvePaint(swatch.paint, anchor.current));
    if (resolved) setHsva(rgbaToHsva(resolved));
    emit(resolved ? write(resolved, writing) : swatch.value);
    if (paletteOnly) setOpen(false);
  };

  const display = draft ?? stored ?? "";
  const ownError =
    typedError ??
    (invalidValue && draft === null
      ? paletteOnly
        ? messages.colorNotInSwatches
        : messages.colorInvalid
      : undefined);
  // A tinta da amostra: a cor lida, senão a da paleta que o texto diz.
  const paint = rgba
    ? formatColor(rgba, "rgb", { alpha: true })
    : invalidValue
      ? undefined
      : storedSwatch?.paint;
  const selectedSwatch =
    storedSwatch ?? (rgba ? findSwatch(swatches, write(rgba, writing)) : undefined);
  return {
    writing,
    swatches,
    paletteOnly,
    hsva,
    open,
    setOpen,
    display,
    ownError,
    paint,
    selectedSwatch,
    type,
    leave,
    reset,
    pickHsva,
    pickSwatch,
  };
}

/** O que o `useColorValue` entrega ao renderizador e ao painel. */
export type ColorValue = ReturnType<typeof useColorValue>;
