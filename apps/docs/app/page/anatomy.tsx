import { useElementSize } from "@geminexus/reactify/helpers";
import { Fragment, useLayoutEffect, useMemo, useState, type ReactNode } from "react";

import { useSiteLocale } from "../i18n";

// A classe que marca cada parte no desenho (achada no DOM para medir) e o
// contorno tracejado que mostra a caixa dela.
const markerClass = (part: string) => `anatomy-part-${part}`;
const outline = "outline-1 outline-offset-2 outline-dashed outline-current";

/** O nome da raiz na legenda: ela recebe `className`, não uma chave de `classNames`. */
const ROOT = "root";

/** O diâmetro do número (`size-5.5`) e a folga entre ele e o contorno. */
const MARKER = 22;
const GAP = 6;
/** Escala máxima da peça: maior, as partes pequenas (um ícone) ficam à vista. */
const MAX_ZOOM = 1.5;
/** Folga do palco em volta da peça, onde ficam os números (cada lado). */
const STAGE_PAD = MARKER + GAP * 2 + 8;

interface Marker {
  part: string;
  /** O canto do número, relativo ao palco. */
  x: number;
  y: number;
  /** O fio do número até a parte (só nas partes; a raiz encosta no canto). */
  line?: { x: number; top: number; height: number };
}

// Os números, relativos ao palco, sempre fora do contorno: o da raiz encosta
// no canto de cima à esquerda dela; o de cada parte fica acima ou abaixo da
// raiz (alternando, para vizinhos não se cobrirem), na direção da parte, com
// um fio até o contorno dela.
function measure(stage: HTMLElement, parts: readonly string[]): Marker[] {
  const origin = stage.getBoundingClientRect();
  const rootElement = stage.firstElementChild?.firstElementChild;
  if (!rootElement) return [];
  const root = rootElement.getBoundingClientRect();
  // O contorno da raiz fica 4px fora dela, e o das partes, 2px.
  const rootTop = root.top - origin.top - 5;
  const rootBottom = root.bottom - origin.top + 5;
  const markers: Marker[] = [
    {
      part: ROOT,
      x: root.left - origin.left - 5 - MARKER - 2,
      y: rootTop - MARKER - 2,
    },
  ];
  let index = 0;
  for (const part of parts) {
    const element = stage.querySelector(`.${markerClass(part)}`);
    if (!element) continue;
    const box = element.getBoundingClientRect();
    const center = box.left - origin.left + box.width / 2;
    const above = index % 2 === 1;
    index += 1;
    const partTop = box.top - origin.top - 3;
    const partBottom = box.bottom - origin.top + 3;
    const y = above ? rootTop - GAP - MARKER : rootBottom + GAP;
    markers.push({
      part,
      x: center - MARKER / 2,
      y,
      line: above
        ? { x: center, top: y + MARKER, height: Math.max(0, partTop - (y + MARKER)) }
        : { x: center, top: partBottom, height: Math.max(0, y - partBottom) },
    });
  }
  return markers;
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
}

// A chave de customização da parte: `className` na raiz.
const keyOf = (part: string) => (part === ROOT ? "className" : `classNames.${part}`);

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
export function Anatomy({ name, parts, render, labels }: AnatomyProps) {
  const { messages } = useSiteLocale();
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const frameSize = useElementSize(frame);
  const [zoom, setZoom] = useState(1);
  const [markers, setMarkers] = useState<Marker[]>();
  const classNames = useMemo(
    () => Object.fromEntries(parts.map((part) => [part, `${markerClass(part)} ${outline}`])),
    [parts],
  );
  // A escala que cabe no quadro: até `MAX_ZOOM`, menor quando a peça (com a
  // folga dos números) não cabe. Nada corta e o quadro não rola.
  useLayoutEffect(() => {
    const root = stage?.firstElementChild?.firstElementChild;
    if (!frame || !root) return;
    const natural = root.getBoundingClientRect().width / zoom;
    const available = frame.clientWidth - STAGE_PAD * 2;
    if (natural <= 0 || available <= 0) return;
    const next = Math.min(MAX_ZOOM, available / natural);
    if (Math.abs(next - zoom) > 0.01) setZoom(next);
  }, [frame, stage, frameSize, zoom]);
  useLayoutEffect(() => {
    if (stage) setMarkers(measure(stage, parts));
  }, [stage, parts, frameSize, zoom]);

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
              style={{ zoom }}
            >
              {render(classNames)}
            </div>
            {markers?.map((marker, index) => (
              <Fragment key={marker.part}>
                {marker.line && marker.line.height > 0 && (
                  <span
                    aria-hidden
                    className="absolute w-px bg-current opacity-60"
                    style={{
                      left: marker.line.x,
                      top: marker.line.top,
                      height: marker.line.height,
                    }}
                  />
                )}
                <span
                  aria-hidden
                  className="absolute grid size-5.5 place-items-center rounded-full bg-foreground text-meta font-bold text-background tabular-nums"
                  style={{ left: marker.x, top: marker.y }}
                >
                  {index + 1}
                </span>
              </Fragment>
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
                </Fragment>
              ))}
            </p>
          )}
        </figcaption>
      </figure>
    </div>
  );
}
