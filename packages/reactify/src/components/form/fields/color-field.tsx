import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";

import type { ColorSwatch, FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Button } from "../../actions/button/button";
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
import { useKitDefaults } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { solidColor } from "../../../lib/solid-color";
import { useHydrated } from "../../../lib/use-hydrated";
import { cn } from "../../../lib/utils";
import { capturePointer } from "../../../lib/pointer-capture";
import { Input } from "../../../primitives/input";
import { Popover, PopoverContent, PopoverTrigger } from "../../../primitives/popover";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { useFieldInputProps } from "./field-input";

export type ColorFieldConfig = Extract<FieldConfig, { type: "color" }>;

/** Uma cor da paleta já lida: o valor, o nome e a tinta que a amostra usa. */
interface Swatch {
  value: string;
  label: string;
  /** A cor CSS que pinta a amostra (o sólido do tom, ou a cor como veio). */
  paint: string;
  /** A cor em partes, quando o texto é hex, `rgb()` ou `hsl()`. */
  rgba: RgbaColor | undefined;
}

function readSwatches(swatches: readonly ColorSwatch[] | undefined): Swatch[] {
  return (swatches ?? []).map((swatch) => {
    const value = typeof swatch === "string" ? swatch : swatch.value;
    const label = typeof swatch === "string" ? swatch : swatch.label;
    const paint = isKitTone(value) ? solidColor(value) : value;
    return { value, label, paint, rgba: parseColor(value) };
  });
}

/** Como o valor é escrito: a notação e se leva a transparência. */
interface Writing {
  format: ColorFormat;
  alpha: boolean;
}

const write = (rgba: RgbaColor, writing: Writing) =>
  formatColor(writing.alpha ? rgba : { ...rgba, a: 1 }, writing.format, { alpha: writing.alpha });

/** A cor da paleta que o texto diz: a mesma cor em partes, ou o mesmo texto sem caixa. */
function findSwatch(swatches: readonly Swatch[], text: string): Swatch | undefined {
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
function resolvePaint(paint: string, host: Element | null): RgbaColor | undefined {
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
const START: HsvaColor = { h: 220, s: 0.75, v: 0.85, a: 1 };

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
function SwatchSample({ paint, className }: { paint: string | undefined; className?: string }) {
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

/**
 * Cor, digitada ou escolhida no painel que a amostra abre: a área de
 * saturação e brilho, o trilho de matiz (e o de opacidade, com `alpha`), o
 * conta-gotas onde o navegador o oferece e a paleta (`swatches`). O valor é o
 * texto da cor no `format` (`"#1D4ED8"`); a digitação aceita hex, `rgb()` e
 * `hsl()` e normaliza ao sair. Com `swatchesOnly`, o painel traz só a paleta
 * e o valor é sempre uma das cores dela, como foi escrita (um tom do kit
 * continua sendo o nome do tom).
 *
 * Na área, ← e → movem a saturação e ↑ e ↓ o brilho; nos trilhos, as setas
 * andam e Home e End vão às pontas; com Shift, o passo é dez vezes maior.
 * Alt+↓ no texto abre o painel.
 *
 * Partes: as da chave `Field` (`control` é o input do texto) e as próprias
 * (`colorFieldParts`, chave `ColorField`).
 *
 * Interno: usado pelo `FormBuilder`.
 *
 * @internal
 */
export function ColorFieldRenderer({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
  disabled,
  readonly,
  required,
  className,
  rootProps,
}: FieldRendererProps<ColorFieldConfig>) {
  const { messages, icons } = useKit();
  const hydrated = useHydrated();
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  const inputProps = useFieldInputProps(config.slotProps);
  const own = useKitDefaults("ColorField", { classNames: config.classNames }).classNames;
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
  const anchor = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const swatchRef = useRef<HTMLButtonElement>(null);
  const popupSlot = "color-field-popup";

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
  const shownError = ownError ? [ownError] : error;
  // A tinta da amostra: a cor lida, senão a da paleta que o texto diz.
  const paint = rgba
    ? formatColor(rgba, "rgb", { alpha: true })
    : invalidValue
      ? undefined
      : storedSwatch?.paint;
  const selectedSwatch =
    storedSwatch ?? (rgba ? findSwatch(swatches, write(rgba, writing)) : undefined);
  const canPickFromScreen = hydrated && config.eyeDropper !== false && "EyeDropper" in globalThis;
  const sample = <SwatchSample paint={paint} className={own?.swatch} />;

  let panel: ReactNode = null;
  if (open) {
    const palette =
      swatches.length > 0 ? (
        <ColorSwatches
          swatches={swatches}
          selected={selectedSwatch}
          onPick={pickSwatch}
          label={messages.colorSwatches}
          focusRef={paletteOnly ? swatchRef : undefined}
          className={own?.swatches}
          optionClassName={own?.swatchOption}
        />
      ) : null;
    panel = paletteOnly ? (
      palette
    ) : (
      <>
        <ColorArea
          hsva={hsva}
          onChange={pickHsva}
          label={messages.colorArea}
          valueText={messages.colorAreaValue(Math.round(hsva.s * 100), Math.round(hsva.v * 100))}
          focusRef={areaRef}
          className={own?.area}
          thumbClassName={own?.thumb}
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
              className={own?.slider}
              thumbClassName={own?.thumb}
            />
            {writing.alpha && (
              <ColorSlider
                channel="alpha"
                hsva={hsva}
                onChange={pickHsva}
                label={messages.colorAlpha}
                className={own?.slider}
                thumbClassName={own?.thumb}
              />
            )}
          </div>
        </div>
        {palette}
      </>
    );
  }

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={shownError}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          // Só leitura ou desabilitado: o painel não abre.
          if (next && (readonly || disabled)) return;
          setOpen(next);
          if (!next) {
            leave();
            onBlur();
          }
        }}
      >
        <div
          ref={anchor}
          // O texto se julga quando o foco sai da moldura inteira, não quando
          // passa do input para a amostra ou para o botão de limpar.
          onBlur={(event) => {
            const next = event.relatedTarget;
            if (event.currentTarget.contains(next)) return;
            if (open || next?.closest(`[data-slot=${popupSlot}]`)) return;
            leave();
          }}
        >
          <FieldBox
            {...fieldBoxStyle(config)}
            readonly={readonly}
            disabled={disabled}
            open={open}
            onClear={
              clearable && !readonly && display !== ""
                ? () => {
                    reset();
                    onChange(undefined);
                  }
                : undefined
            }
            className={classNames?.box}
          >
            {readonly || disabled ? (
              <span className="flex items-center self-center pr-1.5 pl-2.5">{sample}</span>
            ) : (
              <PopoverTrigger
                render={
                  <Button
                    variant="text"
                    color="neutral"
                    size="icon"
                    aria-label={messages.openColorPicker}
                    // Cabe na moldura compacta (32px) a partir de `md`; 44px no celular.
                    className="mx-0.5 self-center group-data-[variant=underlined]/field-box:justify-start md:size-8"
                  />
                }
              >
                {sample}
              </PopoverTrigger>
            )}
            <Input
              {...fieldControlAttrs(config.loading)}
              id={id}
              ref={inputRef as Ref<HTMLInputElement>}
              name={config.name}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              {...inputProps}
              value={display}
              onChange={(event) => type(event.target.value)}
              onKeyDown={(event) => {
                if (readonly || disabled) return;
                if (event.key === "ArrowDown" && event.altKey) {
                  event.preventDefault();
                  setOpen(true);
                  return;
                }
                // Enter envia o formulário sem sair do campo: o texto se julga antes.
                if (event.key === "Enter") leave();
              }}
              onBlur={onBlur}
              readOnly={readonly}
              disabled={disabled}
              aria-required={required || undefined}
              placeholder={config.placeholder ?? (paletteOnly ? undefined : "#000000")}
              aria-invalid={!!shownError || undefined}
              aria-describedby={describedBy(id, { hint: config.hint, error: shownError })}
              className={cn(fieldControlClass, "pl-0.5 tabular-nums", classNames?.control)}
            />
          </FieldBox>
        </div>
        <PopoverContent
          anchor={anchor}
          align="start"
          initialFocus={paletteOnly ? swatchRef : areaRef}
          data-slot={popupSlot}
          // O painel é um diálogo: leva o nome do botão que o abre.
          aria-label={messages.openColorPicker}
          className={cn("flex w-64 max-w-[calc(100vw-2rem)] flex-col gap-3 p-3", own?.popup)}
        >
          {panel}
        </PopoverContent>
      </Popover>
    </FieldFrame>
  );
}

/** Props do `ColorField`: a config do tipo `color` mais o contrato de valor (o texto da cor). */
export type ColorFieldProps = ConventionalProps<ColorFieldConfig, string | null>;

/**
 * Cor fora do `FormBuilder`, com o mesmo painel do campo `color` do
 * formulário. Controlado com `value`, não controlado com `defaultValue`; o
 * `onChange` recebe o texto da cor no `format` (`"#1D4ED8"`) e `undefined` ao
 * limpar. Serve direto no `Controller` do react-hook-form (`{...field}`).
 *
 * @example <ColorField label="Cor da marca" defaultValue="#1D4ED8" swatches={["#1D4ED8", "#F59E0B"]} />
 */
export function ColorField(props: ColorFieldProps): ReactElement {
  return (
    <ColorFieldRenderer
      {...useConventionalField<ColorFieldConfig, string | null>("color", props, null)}
    />
  );
}
