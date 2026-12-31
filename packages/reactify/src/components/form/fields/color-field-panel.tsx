import {
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";

import { Button } from "../../actions/button/button";
import { hsvaToRgba, parseColor, rgbaToHsva, type HsvaColor } from "../../../lib/color";
import type { ClassNames } from "../../../lib/customization";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { capturePointer } from "../../../lib/pointer-capture";
import { cn } from "../../../lib/utils";
import type { ColorValue, Swatch } from "./color-field-value";

// O painel do `ColorFieldRenderer`: a área, os trilhos, a paleta, o
// conta-gotas e a amostra da moldura. Interno.

// O xadrez por trás da cor translúcida, só com tokens.
const checker: CSSProperties = {
  backgroundImage: "repeating-conic-gradient(var(--muted) 0% 25%, var(--background) 0% 50%)",
  backgroundSize: "8px 8px",
};

// O marcador da área e dos trilhos: fio da cor do fundo e anel da tinta do
// texto, para aparecer sobre qualquer cor nos dois temas.
const thumbClass =
  "pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background shadow-sm ring-1 ring-foreground/70";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** O arraste dentro de uma caixa: a posição do ponteiro em frações de 0 a 1. */
function useDrag(onMove: (x: number, y: number) => void, disabled: boolean) {
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return;
    onMove(
      clamp01((event.clientX - box.left) / box.width),
      clamp01((event.clientY - box.top) / box.height),
    );
  };
  return {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      if (disabled || event.button !== 0) return;
      capturePointer(event.currentTarget, event.pointerId);
      event.currentTarget.focus();
      move(event);
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      if (disabled || !event.currentTarget.hasPointerCapture?.(event.pointerId)) return;
      move(event);
    },
  };
}

// O passo das setas: 1% (1 grau no matiz); com Shift, dez vezes mais.
const stepOf = (event: KeyboardEvent) => (event.shiftKey ? 10 : 1);

/**
 * A área de saturação (horizontal) e brilho (vertical). Um `slider` de duas
 * dimensões: ← e → movem a saturação, ↑ e ↓ o brilho, e o leitor de tela ouve
 * as duas porcentagens.
 */
function ColorArea({
  hsva,
  onChange,
  label,
  valueText,
  focusRef,
  className,
  thumbClassName,
}: {
  hsva: HsvaColor;
  onChange: (next: HsvaColor) => void;
  label: string;
  valueText: string;
  focusRef: Ref<HTMLDivElement>;
  className: string | undefined;
  thumbClassName: string | undefined;
}) {
  const drag = useDrag((x, y) => onChange({ ...hsva, s: x, v: 1 - y }), false);
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const size = stepOf(event) / 100;
    const moves: Record<string, Partial<HsvaColor>> = {
      ArrowLeft: { s: clamp01(hsva.s - size) },
      ArrowRight: { s: clamp01(hsva.s + size) },
      ArrowUp: { v: clamp01(hsva.v + size) },
      ArrowDown: { v: clamp01(hsva.v - size) },
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    onChange({ ...hsva, ...next });
  };
  return (
    <div
      ref={focusRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(hsva.s * 100)}
      aria-valuetext={valueText}
      data-slot="color-field-area"
      {...drag}
      onKeyDown={keys}
      // O matiz puro por baixo; por cima, o branco à esquerda e o preto embaixo.
      style={{
        backgroundColor: `hsl(${Math.round(hsva.h)} 100% 50%)`,
        backgroundImage:
          "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
      }}
      className={cn(
        "relative h-36 w-full cursor-crosshair touch-none rounded-md outline-hidden focus-visible:focus-outline",
        className,
      )}
    >
      <span
        data-slot="color-field-thumb"
        style={{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%` }}
        className={cn(thumbClass, thumbClassName)}
      />
    </div>
  );
}

/** Um trilho horizontal do painel: o matiz (0 a 360 graus) ou a opacidade (0 a 100%). */
function ColorSlider({
  channel,
  hsva,
  onChange,
  label,
  className,
  thumbClassName,
}: {
  channel: "hue" | "alpha";
  hsva: HsvaColor;
  onChange: (next: HsvaColor) => void;
  label: string;
  className: string | undefined;
  thumbClassName: string | undefined;
}) {
  const hue = channel === "hue";
  const max = hue ? 360 : 100;
  const now = hue ? Math.round(hsva.h) : Math.round(hsva.a * 100);
  const set = (value: number) => {
    const bounded = Math.min(max, Math.max(0, value));
    // 360 graus é o mesmo vermelho do 0: o marcador fica na ponta, sem voltar.
    onChange(hue ? { ...hsva, h: Math.min(bounded, 359.9) } : { ...hsva, a: bounded / 100 });
  };
  const drag = useDrag((x) => set(x * max), false);
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const size = stepOf(event);
    const targets: Record<string, number> = {
      ArrowLeft: now - size,
      ArrowDown: now - size,
      ArrowRight: now + size,
      ArrowUp: now + size,
      Home: 0,
      End: max,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    set(target);
  };
  const { r, g, b } = hsvaToRgba({ ...hsva, a: 1 });
  const solid = `${Math.round(r)} ${Math.round(g)} ${Math.round(b)}`;
  const track = hue
    ? "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)"
    : `linear-gradient(to right, rgb(${solid} / 0), rgb(${solid}))`;
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={now}
      aria-valuetext={hue ? `${now}°` : `${now}%`}
      data-slot="color-field-slider"
      data-channel={channel}
      {...drag}
      onKeyDown={keys}
      style={hue ? undefined : checker}
      className={cn(
        // A altura do alvo é 24px (44px no toque, pelo respiro em volta); o
        // trilho pintado fica no meio.
        "relative h-4 w-full cursor-pointer touch-none rounded-full outline-hidden focus-visible:focus-outline pointer-coarse:my-2",
        className,
      )}
    >
      <span
        aria-hidden
        style={{ backgroundImage: track }}
        className="absolute inset-0 rounded-full border border-border"
      />
      <span
        data-slot="color-field-thumb"
        style={{ left: `${(now / max) * 100}%`, top: "50%" }}
        className={cn(thumbClass, thumbClassName)}
      />
    </div>
  );
}

/**
 * A paleta: um grupo com uma parada de Tab; as setas, o Home e o End andam
 * entre as cores, e Enter, espaço ou clique escolhem. A escolhida leva o ✓.
 */
function ColorSwatches({
  swatches,
  selected,
  onPick,
  label,
  focusRef,
  className,
  optionClassName,
}: {
  swatches: readonly Swatch[];
  selected: Swatch | undefined;
  onPick: (swatch: Swatch) => void;
  label: string;
  focusRef: Ref<HTMLButtonElement> | undefined;
  className: string | undefined;
  optionClassName: string | undefined;
}) {
  const group = useRef<HTMLDivElement>(null);
  const start = Math.max(0, selected ? swatches.indexOf(selected) : 0);
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const options = Array.from(group.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    const targets: Record<string, number> = {
      ArrowRight: Math.min(index + 1, options.length - 1),
      ArrowDown: Math.min(index + 1, options.length - 1),
      ArrowLeft: Math.max(index - 1, 0),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: options.length - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    options[target]?.focus();
  };
  return (
    <div
      ref={group}
      role="group"
      aria-label={label}
      data-slot="color-field-swatches"
      onKeyDown={move}
      // Oito por linha com mouse (a linha fecha com a largura do painel) e
      // cinco no toque, onde cada cor tem 44px.
      className={cn("grid grid-cols-8 gap-1.5 pointer-coarse:grid-cols-5", className)}
    >
      {swatches.map((swatch, index) => {
        const isSelected = swatch === selected;
        return (
          <button
            key={`${swatch.value}-${index}`}
            ref={index === start ? focusRef : undefined}
            type="button"
            aria-label={swatch.label}
            aria-pressed={isSelected}
            data-slot="color-field-swatch-option"
            data-selected={isSelected || undefined}
            tabIndex={index === start ? 0 : -1}
            onClick={() => onPick(swatch)}
            style={checker}
            className={cn(
              // Quadrada na largura da coluna.
              "relative aspect-square w-full cursor-pointer overflow-hidden rounded-md border border-border outline-hidden focus-visible:focus-outline",
              optionClassName,
            )}
          >
            <span aria-hidden style={{ background: swatch.paint }} className="absolute inset-0" />
            {isSelected && (
              // O ✓ numa pastilha do fundo: legível sobre qualquer cor.
              <span className="absolute inset-0 m-auto flex size-4 items-center justify-center rounded-full bg-background text-foreground">
                <KitIcon name="check" className="size-3" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** O conta-gotas do navegador, onde existe. */
interface EyeDropperApi {
  open: () => Promise<{ sRGBHex: string }>;
}

function eyeDropper(): EyeDropperApi | undefined {
  const Api = (globalThis as { EyeDropper?: new () => EyeDropperApi }).EyeDropper;
  return Api ? new Api() : undefined;
}

/** A amostra da cor na moldura: a tinta sobre o xadrez, ou o risco do campo sem cor. */
export function SwatchSample({
  paint,
  className,
}: {
  paint: string | undefined;
  className?: string;
}) {
  return (
    <span
      data-slot="color-field-swatch"
      data-empty={paint === undefined || undefined}
      style={paint === undefined ? undefined : checker}
      className={cn(
        "relative block size-5 shrink-0 overflow-hidden rounded-sm border border-border",
        // Sem cor: um risco na diagonal, no lugar da tinta.
        paint === undefined &&
          "bg-background after:absolute after:top-1/2 after:left-1/2 after:h-px after:w-[141%] after:-translate-x-1/2 after:-translate-y-1/2 after:-rotate-45 after:bg-muted-foreground",
        className,
      )}
    >
      {paint !== undefined && (
        <span aria-hidden style={{ background: paint }} className="absolute inset-0" />
      )}
    </span>
  );
}

interface ColorPanelProps {
  color: ColorValue;
  /** O campo aceita o conta-gotas (a página já hidratou e o `eyeDropper` não foi desligado). */
  eyeDropper: boolean;
  areaRef: RefObject<HTMLDivElement | null>;
  swatchRef: RefObject<HTMLButtonElement | null>;
  classNames: ColorPanelClassNames | undefined;
}

type ColorPanelClassNames = ClassNames<"swatches" | "swatchOption" | "area" | "thumb" | "slider">;

/** O conteúdo do painel: só a paleta, ou a área, os trilhos, o conta-gotas e a paleta. */
export function ColorPanel({
  color,
  eyeDropper: allowEyeDropper,
  areaRef,
  swatchRef,
  classNames,
}: ColorPanelProps): ReactNode {
  const { messages, icons } = useKit();
  const { swatches, selectedSwatch, pickSwatch, paletteOnly, hsva, pickHsva, writing } = color;
  const canPickFromScreen = allowEyeDropper && "EyeDropper" in globalThis;
  const palette =
    swatches.length > 0 ? (
      <ColorSwatches
        swatches={swatches}
        selected={selectedSwatch}
        onPick={pickSwatch}
        label={messages.colorSwatches}
        focusRef={paletteOnly ? swatchRef : undefined}
        className={classNames?.swatches}
        optionClassName={classNames?.swatchOption}
      />
    ) : null;
  return paletteOnly ? (
    palette
  ) : (
    <>
      <ColorArea
        hsva={hsva}
        onChange={pickHsva}
        label={messages.colorArea}
        valueText={messages.colorAreaValue(Math.round(hsva.s * 100), Math.round(hsva.v * 100))}
        focusRef={areaRef}
        className={classNames?.area}
        thumbClassName={classNames?.thumb}
      />
      <div className="flex items-center gap-2">
        {canPickFromScreen && (
          <Button
            variant="text"
            color="neutral"
            size="icon"
            aria-label={messages.colorEyeDropper}
            className="shrink-0 md:size-8"
            onClick={() => {
              void eyeDropper()
                ?.open()
                .then(({ sRGBHex }) => {
                  const picked = parseColor(sRGBHex);
                  if (picked) pickHsva(rgbaToHsva({ ...picked, a: hsva.a }));
                })
                // Esc no conta-gotas rejeita a promessa: a pessoa só desistiu.
                .catch(() => undefined);
            }}
          >
            {icons.eyeDropper}
          </Button>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-3 px-2">
          <ColorSlider
            channel="hue"
            hsva={hsva}
            onChange={pickHsva}
            label={messages.colorHue}
            className={classNames?.slider}
            thumbClassName={classNames?.thumb}
          />
          {writing.alpha && (
            <ColorSlider
              channel="alpha"
              hsva={hsva}
              onChange={pickHsva}
              label={messages.colorAlpha}
              className={classNames?.slider}
              thumbClassName={classNames?.thumb}
            />
          )}
        </div>
      </div>
      {palette}
    </>
  );
}
