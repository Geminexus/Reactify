import { useElementSize } from "@geminexus/reactify/helpers";
import { Fragment, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";

import { statePartsOf, type ApiState } from "../api/api-doc";
import { useSiteLocale } from "../i18n";
import {
  fitZoom,
  GAP,
  MARKER,
  placeMarkers,
  ROOT,
  scaleBox,
  type Box,
  type PlacedMarker,
} from "./anatomy-layout";

// A classe que marca cada parte no desenho (achada no DOM para medir) e o
// contorno tracejado que mostra a caixa dela.
const markerClass = (part: string) => `anatomy-part-${part}`;
const outline = "outline-1 outline-offset-2 outline-dashed outline-current";

/** Escala máxima da peça: maior, as partes pequenas (um ícone) ficam à vista. */
const MAX_ZOOM = 1.5;
/** Folga do palco em volta da peça, onde ficam os números (cada lado). */
const STAGE_PAD = MARKER + GAP * 2 + 8;
/** Largura mínima da peça fluida: abaixo disso ela encolhe em escala, como num celular. */
const FLUID_MIN_WIDTH = 320;
/** Teto da espera pela entrada da peça, para a animação que `getAnimations` não vê. */
const SETTLE_MS = 1000;

// A peça tem um contêiner de largura (`@container`, na raiz ou dentro)? No
// palco que se ajusta ao conteúdo, ele não tem largura própria e encolhe a 0:
// essa peça precisa de largura definida.
function hasSizeContainer(root: Element): boolean {
  return [root, ...root.querySelectorAll("*")].some((element) => {
    const type = getComputedStyle(element).containerType;
    return type === "inline-size" || type === "size";
  });
}

// As caixas da raiz e das partes desenhadas, relativas ao palco e na escala 1
// (a medida dividida pela escala em vigor): não dependem do zoom, e a escala e
// os números saem delas numa conta só, sem laço de medida.
function measure(
  stage: HTMLElement,
  parts: readonly string[],
  zoom: number,
): { root: Box; parts: { part: string; box: Box }[] } | undefined {
  const origin = stage.getBoundingClientRect();
  const natural = (rect: DOMRect): Box =>
    scaleBox(
      {
        left: rect.left - origin.left,
        top: rect.top - origin.top,
        right: rect.right - origin.left,
        bottom: rect.bottom - origin.top,
      },
      1 / zoom,
    );
  const rootElement = stage.firstElementChild?.firstElementChild;
  if (!rootElement) return undefined;
  // A parte sem caixa (fora do estado desenhado, `display: none`) não ganha
  // número: vai para "Em outros estados" na legenda.
  const boxes = parts.flatMap((part) => {
    const rect = stage.querySelector(`.${markerClass(part)}`)?.getBoundingClientRect();
    return rect && (rect.width > 0 || rect.height > 0) ? [{ part, box: natural(rect) }] : [];
  });
  return { root: natural(rootElement.getBoundingClientRect()), parts: boxes };
}

export interface AnatomyProps {
  /** O nome da peça, no nome acessível do desenho. */
  name: string;
  /** As partes de `classNames` (o `<nome>Parts` do kit). */
  parts: readonly string[];
  /** Desenha a peça com as classes recebidas em `classNames`. */
  render: (classNames: Record<string, string>) => ReactNode;
  /** O nome de cada parte em palavras (`root` é a raiz); sem ele, só a chave. */
  labels?: Partial<Record<string, string>>;
  /** Os `data-*` da peça (`ApiDoc.states`): cada parte na legenda diz os seus. */
  states?: readonly ApiState[];
  /**
   * A largura de layout da peça, em px (a escala a faz caber no quadro). Sem
   * ela, a peça com contêiner de largura (`@container`) ocupa o quadro e a
   * outra se ajusta ao conteúdo.
   */
  width?: number;
}

// A chave de customização da parte: `className` na raiz.
const keyOf = (part: string) => (part === ROOT ? "className" : `classNames.${part}`);

// Os `data-*` de uma parte da linha "Em outros estados", entre parênteses.
function hiddenStates(part: string, states: readonly ApiState[]): ReactNode {
  const own = states.filter((state) => statePartsOf(state).includes(part));
  if (own.length === 0) return null;
  return (
    <>
      {" ("}
      {own.map((state, index) => (
        <Fragment key={state.attr}>
          {index > 0 && ", "}
          <code className="font-mono">{state.attr}</code>
        </Fragment>
      ))}
      {")"}
    </>
  );
}

// Os `data-*` que a parte leva, em linha, com o rótulo "Estados".
function PartStates({ part, states }: { part: string; states: readonly ApiState[] }) {
  const { messages } = useSiteLocale();
  const own = states.filter((state) => statePartsOf(state).includes(part));
  if (own.length === 0) return null;
  return (
    <span className="text-meta text-muted-foreground">
      {messages.componentDoc.anatomy.states}{" "}
      {own.map((state, index) => (
        <Fragment key={state.attr}>
          {index > 0 && ", "}
          {/* Sem quebra no hífen: `data-` sozinho no fim da linha não diz nada. */}
          <code className="font-mono whitespace-nowrap text-foreground">{state.attr}</code>
        </Fragment>
      ))}
    </span>
  );
}

/**
 * A Anatomia: a peça desenhada com cada parte de `classNames` contornada e
 * numerada (medida no navegador), e a legenda com o número, a parte e a
 * chave. As partes que o estado desenhado não mostra vão para uma linha à
 * parte. Vale para toda peça do formato único de customização.
 *
 * @example
 * <Anatomy name="Button" parts={buttonParts}
 *   render={(classNames) => <Button classNames={classNames}>Salvar</Button>} />
 */
export function Anatomy({ name, parts, render, labels, states = [], width }: AnatomyProps) {
  const { messages } = useSiteLocale();
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const frameSize = useElementSize(frame);
  const [zoom, setZoom] = useState(1);
  const [markers, setMarkers] = useState<PlacedMarker[]>();
  const classNames = useMemo(
    () => Object.fromEntries(parts.map((part) => [part, `${markerClass(part)} ${outline}`])),
    [parts],
  );
  const [fluid, setFluid] = useState(false);
  const [inner, setInner] = useState<number>();
  const stageSize = useElementSize(stage);
  // Peça com entrada animada (as pílulas do TableFilters, no `motion`) não
  // muda de tamanho ao fim da entrada: medida na entrada, o fio sai do lugar
  // de passagem. Mede de novo quando as animações do palco terminam e, para a
  // animação que não passa pela Web Animations API, também no teto de tempo.
  const [settled, setSettled] = useState(0);
  useEffect(() => {
    if (!stage) return;
    let alive = true;
    const settle = () => {
      if (alive) setSettled((count) => count + 1);
    };
    const running = stage.getAnimations?.({ subtree: true }) ?? [];
    if (running.length > 0) {
      void Promise.allSettled(running.map((animation) => animation.finished)).then(settle);
    }
    const timer = setTimeout(settle, SETTLE_MS);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [stage]);
  // A largura útil do quadro (sem a folga dos números). Depende só do quadro,
  // nunca da peça: a escala sai dela sem realimentar a medida.
  useLayoutEffect(() => {
    if (frame) setInner(frame.clientWidth - STAGE_PAD * 2);
  }, [frame, frameSize]);
  useLayoutEffect(() => {
    const root = stage?.firstElementChild?.firstElementChild;
    if (root) setFluid(hasSizeContainer(root));
  }, [stage]);
  // A peça com `width` ou com contêiner de largura ganha largura definida: a
  // dada, ou a do quadro (no mínimo a de um celular); a outra se ajusta ao
  // conteúdo.
  const layoutWidth =
    width ?? (fluid && inner !== undefined ? Math.max(inner, FLUID_MIN_WIDTH) : undefined);
  // A escala que cabe no quadro: até `MAX_ZOOM`, menor quando a peça (com a
  // folga dos números e os números empurrados para a direita) não cabe.
  // Nada corta e o quadro não rola. A escala e os números saem das caixas na
  // escala 1, numa conta só: medir de novo na escala nova dá o mesmo.
  useLayoutEffect(() => {
    if (!stage || inner === undefined) return;
    const boxes = measure(stage, parts, zoom);
    if (!boxes) return;
    const next = fitZoom(boxes.root, boxes.parts, inner, MAX_ZOOM);
    const applied = Math.abs(next - zoom) > 0.01 ? next : zoom;
    if (applied !== zoom) setZoom(applied);
    setMarkers(
      placeMarkers(
        scaleBox(boxes.root, applied),
        boxes.parts.map((item) => ({ ...item, box: scaleBox(item.box, applied) })),
      ),
    );
  }, [stage, parts, inner, layoutWidth, stageSize, zoom, settled]);

  // Antes de medir (e no HTML pré-renderizado), todas as partes na legenda.
  const shown = markers?.map((marker) => marker.part) ?? [ROOT, ...parts];
  const hidden = parts.filter((part) => !shown.includes(part));

  return (
    // O contêiner por fora: a consulta `@kit-md:` mede o quadro, não a si mesma.
    // A figura leva a legenda no `figcaption`: o desenho é `inert`, e o
    // leitor de tela lê as partes por ela.
    <div className="@container rounded-xl border border-border bg-card">
      <figure
        aria-label={messages.componentDoc.anatomy.figure(name)}
        className="m-0 flex flex-col gap-6 p-6 @kit-md:flex-row @kit-md:items-center"
      >
        <div
          ref={setFrame}
          className="grid min-w-0 flex-1 place-items-center"
          style={{ padding: `${STAGE_PAD}px` }}
        >
          <div ref={setStage} inert className="relative">
            {/* A peça em escala (`zoom`, a que cabe no quadro), para as partes
                pequenas ficarem à vista; os números ficam fora dela, no
                tamanho do texto. */}
            <div
              // O contorno da raiz na cor do texto da página: o `currentColor`
              // da raiz é o do texto dela (branco num botão `flat`), que some no cartão.
              className="[&>*:first-child]:outline-1 [&>*:first-child]:outline-offset-4 [&>*:first-child]:outline-foreground [&>*:first-child]:outline-dashed"
              style={{ zoom, width: layoutWidth }}
            >
              {render(classNames)}
            </div>
            {/* Os fios do número até a parte (na diagonal quando o número
                foi empurrado para não cobrir o vizinho). */}
            <svg
              aria-hidden
              className="pointer-events-none absolute inset-0 size-full overflow-visible text-foreground opacity-60"
            >
              {markers?.map(
                (marker) =>
                  marker.line && (
                    <line
                      key={marker.part}
                      {...marker.line}
                      stroke="currentColor"
                      strokeWidth={1}
                    />
                  ),
              )}
            </svg>
            {markers?.map((marker, index) => (
              <span
                key={marker.part}
                aria-hidden
                className="absolute grid size-5.5 place-items-center rounded-full bg-foreground text-meta font-bold text-background tabular-nums"
                style={{ left: marker.x, top: marker.y }}
              >
                {index + 1}
              </span>
            ))}
          </div>
        </div>
        <figcaption className="flex min-w-0 flex-1 flex-col text-ui">
          {/* `role="list"`: com `list-none`, o Safari tira a semântica de lista. */}
          <ol role="list" className="m-0 flex list-none flex-col p-0">
            {shown.map((part, index) => {
              const label =
                labels?.[part] ?? (part === ROOT ? messages.componentDoc.anatomy.root : undefined);
              return (
                <li
                  key={part}
                  className="flex items-baseline gap-3 border-b border-border py-2 last:border-b-0"
                >
                  <span className="w-5 shrink-0 font-bold tabular-nums">{index + 1}</span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    {label && <span className="text-foreground">{label}</span>}
                    <code className="font-mono text-meta [overflow-wrap:anywhere] text-muted-foreground">
                      {keyOf(part)}
                    </code>
                    <PartStates part={part} states={states} />
                  </span>
                </li>
              );
            })}
          </ol>
          {hidden.length > 0 && (
            <p className="m-0 pt-2 ps-8 text-meta text-muted-foreground">
              {messages.componentDoc.anatomy.otherStates}{" "}
              {hidden.map((part, index) => (
                <Fragment key={part}>
                  {index > 0 && ", "}
                  <code className="font-mono">{keyOf(part)}</code>
                  {/* Os `data-*` da parte que o desenho não mostra, entre parênteses. */}
                  {hiddenStates(part, states)}
                </Fragment>
              ))}
            </p>
          )}
        </figcaption>
      </figure>
    </div>
  );
}
