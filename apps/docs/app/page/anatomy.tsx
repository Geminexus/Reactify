import { useElementSize } from "@geminexus/reactify/helpers";
import { Fragment, useLayoutEffect, useMemo, useState, type ReactNode } from "react";

import { useSiteLocale } from "../i18n";

// A classe que marca cada parte no desenho (achada no DOM para medir) e o
// contorno tracejado que mostra a caixa dela.
const markerClass = (part: string) => `anatomy-part-${part}`;
const outline = "outline-1 outline-offset-2 outline-dashed outline-current";

/** O nome da raiz na legenda: ela recebe `className`, não uma chave de `classNames`. */
const ROOT = "root";

interface Marker {
  part: string;
  x: number;
  y: number;
}

// A caixa de cada parte desenhada, relativa ao palco; a raiz é o primeiro
// filho do quadro ampliado. O número vai acima e abaixo, alternado, para dois vizinhos não
// se cobrirem.
function measure(stage: HTMLElement, parts: readonly string[]): Marker[] {
  const origin = stage.getBoundingClientRect();
  const boxes: { part: string; box: DOMRect }[] = [];
  const root = stage.firstElementChild?.firstElementChild;
  if (root) boxes.push({ part: ROOT, box: root.getBoundingClientRect() });
  for (const part of parts) {
    const element = stage.querySelector(`.${markerClass(part)}`);
    if (element) boxes.push({ part, box: element.getBoundingClientRect() });
  }
  return boxes.map(({ part, box }, index) => ({
    part,
    x: part === ROOT ? box.left - origin.left - 26 : box.left - origin.left,
    y: index % 2 === 0 ? box.top - origin.top - 30 : box.bottom - origin.top + 8,
  }));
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
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const size = useElementSize(stage);
  const [markers, setMarkers] = useState<Marker[]>();
  const classNames = useMemo(
    () => Object.fromEntries(parts.map((part) => [part, `${markerClass(part)} ${outline}`])),
    [parts],
  );
  useLayoutEffect(() => {
    if (stage) setMarkers(measure(stage, parts));
  }, [stage, parts, size]);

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
        <div className="grid min-w-0 flex-1 place-items-center overflow-x-auto px-10 py-12">
          <div ref={setStage} inert className="relative">
            {/* A peça em escala maior (`zoom`), para as partes caberem à vista;
                os números ficam fora dela, no tamanho do texto. */}
            <div className="[zoom:1.5] [&>*:first-child]:outline-1 [&>*:first-child]:outline-offset-4 [&>*:first-child]:outline-current [&>*:first-child]:outline-dashed">
              {render(classNames)}
            </div>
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
