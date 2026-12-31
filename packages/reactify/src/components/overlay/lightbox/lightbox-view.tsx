import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";

import { Button } from "../../actions/button/button";
import { Carousel } from "../../content/carousel/carousel";
import { useAnnounce } from "../../../lib/announcer";
import { useKit } from "../../../lib/kit-provider";
import { useDebouncedValue } from "../../../lib/use-debounced";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import type { LightboxViewProps } from "./lightbox";
import { LightboxSlide, LightboxThumbnails, LightboxToolbar } from "./lightbox-parts";
import { isZoomed, zoomPercent } from "./lightbox-zoom";
import { useLightboxZoom, type LightboxZoom } from "./use-lightbox-zoom";

// Quanto cada seta do teclado desloca a imagem ampliada.
const KEY_PAN_PX = 80;
// O nível só é dito ao leitor de tela quando o gesto assenta.
const ZOOM_ANNOUNCE_MS = 300;

// O que as setas fazem com a imagem ampliada: mostram o lado da seta.
const panKeys: Record<string, [number, number]> = {
  ArrowLeft: [KEY_PAN_PX, 0],
  ArrowRight: [-KEY_PAN_PX, 0],
  ArrowUp: [0, KEY_PAN_PX],
  ArrowDown: [0, -KEY_PAN_PX],
};

// `+`, `-` e `0` do teclado, com ou sem Shift (o `+` mora no `=` em muitos teclados).
function zoomKey(event: KeyboardEvent, zoom: LightboxZoom): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  if (event.key === "+" || event.key === "=") zoom.zoomIn();
  else if (event.key === "-" || event.key === "_") zoom.zoomOut();
  else if (event.key === "0") zoom.reset();
  else return false;
  return true;
}

/**
 * O que o leitor de tela ouve: a posição nova (as setas não movem o foco) e o
 * nível de zoom, uma vez, quando o gesto assenta. Trocar de imagem desfaz o
 * zoom sem anunciar.
 */
function useLightboxAnnouncements(options: {
  open: boolean;
  index: number;
  count: number;
  scale: number;
}) {
  const { open, index, count, scale } = options;
  const { messages } = useKit();
  const { formatNumber } = useFormat();
  const announce = useAnnounce();

  const announcedIndex = useRef(index);
  const announcedScale = useRef(1);
  useEffect(() => {
    // A imagem nova nasce ajustada: o zoom desfeito pela troca não é dito.
    announcedScale.current = 1;
    if (!open || count <= 1 || announcedIndex.current === index) return;
    announcedIndex.current = index;
    announce(messages.carouselSlide(index + 1, count));
  }, [open, index, count, announce, messages]);

  const settled = useDebouncedValue(scale, ZOOM_ANNOUNCE_MS);
  useEffect(() => {
    if (!open || announcedScale.current === settled) return;
    announcedScale.current = settled;
    announce(
      isZoomed(settled)
        ? messages.lightboxZoomLevel(`${formatNumber("integer", zoomPercent(settled))}`)
        : messages.lightboxZoomFit,
    );
    // Só o nível assentado dispara: a troca de imagem zera a referência acima.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled, open]);
}

/**
 * A galeria aberta: um diálogo de tela cheia no tema escuro (qualquer que
 * seja o tema da página, a imagem pede fundo escuro), com o `Carousel` do kit
 * por dentro (setas, gesto e encaixe são dele), o zoom da imagem à vista e a
 * faixa de miniaturas. Baixada sob demanda pelo `Lightbox`.
 *
 * @internal
 */
export function LightboxView({
  items,
  open,
  onOpenChange,
  index,
  onIndexChange,
  onExited,
  animateOpen,
  loop = false,
  zoomable = true,
  maxZoom = 4,
  thumbnails = false,
  label,
  className,
  classNames,
  rootProps,
}: LightboxViewProps) {
  const { messages, icons } = useKit();
  const count = items.length;
  const single = count <= 1;
  const current = items[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const zoom = useLightboxZoom({ enabled: zoomable, max: maxZoom });
  const showThumbnails = thumbnails && !single;
  useLightboxAnnouncements({ open, index, count, scale: zoom.scale });

  // O Base UI não anima o diálogo que já nasce aberto. A vista monta fechada
  // e abre no passo seguinte, para a entrada (fade e escala) acontecer.
  const [entered, setEntered] = useState(!animateOpen);
  useEffect(() => setEntered(true), []);

  const go = (target: number) => {
    const next = loop ? (target + count) % count : Math.min(Math.max(0, target), count - 1);
    if (next !== index) onIndexChange(next);
  };

  // As teclas valem na galeria inteira, onde quer que o foco esteja; na
  // captura, para o carrossel de dentro não andar junto.
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const handled = () => {
      event.preventDefault();
      event.stopPropagation();
    };
    if (zoomable && zoomKey(event, zoom)) return handled();
    // Nas miniaturas, as setas são da faixa (o foco anda entre elas).
    const inThumbnails =
      event.target instanceof Element &&
      event.target.closest("[data-slot=lightbox-thumbnails]") !== null;
    if (inThumbnails) return;
    const pan = zoom.zoomed ? panKeys[event.key] : undefined;
    if (pan) {
      zoom.pan(pan[0], pan[1]);
      return handled();
    }
    if (single) return;
    const targets: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: count - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    handled();
    go(target);
  };

  return (
    <DialogPrimitive.Root
      open={open && entered}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => {
        // Só a saída pedida por quem usa tira a vista da árvore (não o passo
        // fechado de antes da entrada).
        if (!isOpen && !open) onExited();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop
          data-slot="lightbox-backdrop"
          className={cn(
            // Opaco: a página por trás não disputa com a imagem.
            "dark motion-overlay fixed inset-0 isolate z-50 bg-background",
            classNames?.backdrop,
          )}
        />
        <DialogPrimitive.Popup
          {...rootProps}
          data-slot="lightbox"
          data-single={single || undefined}
          data-zoomed={zoom.zoomed || undefined}
          aria-label={label ?? messages.lightbox}
          initialFocus={closeRef}
          onKeyDownCapture={(event) => {
            rootProps.onKeyDownCapture?.(event);
            keys(event);
          }}
          className={cn(
            "dark motion-dialog fixed inset-0 z-50 flex flex-col text-foreground outline-none",
            // A área segura do aparelho (entalhe, barra de gestos).
            "pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]",
            // A altura das miniaturas entra na conta do slide; na tela baixa
            // (celular deitado) a faixa some e devolve a altura à imagem.
            showThumbnails &&
              "[--lightbox-thumbnails:5rem] [@media(max-height:30rem)]:[--lightbox-thumbnails:0px]",
            className,
          )}
        >
          <div
            data-slot="lightbox-header"
            className={cn(
              "flex min-h-14 shrink-0 items-center justify-between gap-3 ps-4 pe-2",
              classNames?.header,
            )}
          >
            {single ? (
              <span />
            ) : (
              <p
                data-slot="lightbox-counter"
                className={cn("text-ui text-muted-foreground tabular-nums", classNames?.counter)}
              >
                <span aria-hidden>{messages.carouselCounter(index + 1, count)}</span>
                <span className="sr-only">{messages.carouselSlide(index + 1, count)}</span>
              </p>
            )}
            <div className="flex items-center gap-1">
              {zoomable && <LightboxToolbar zoom={zoom} className={classNames?.toolbar} />}
              <DialogPrimitive.Close
                render={
                  <Button
                    ref={closeRef}
                    variant="text"
                    color="neutral"
                    size="icon"
                    rounded="full"
                    aria-label={messages.close}
                    className={classNames?.close}
                  />
                }
              >
                {icons.close}
              </DialogPrimitive.Close>
            </div>
          </div>
          <Carousel
            label={label ?? messages.lightbox}
            value={index}
            onValueChange={onIndexChange}
            loop={loop}
            gap="none"
            indicators="none"
            className="min-h-0 flex-1 px-2 md:px-4"
          >
            {items.map((item, position) => (
              <LightboxSlide
                key={`${item.src}-${position}`}
                item={item}
                active={position === index}
                eager={Math.abs(position - index) <= 1}
                zoom={zoomable ? zoom : undefined}
                onDismiss={() => onOpenChange(false)}
                classNames={classNames}
              />
            ))}
          </Carousel>
          <div
            data-slot="lightbox-caption"
            className={cn(
              "flex min-h-18 shrink-0 items-center justify-center px-4 py-3 text-center text-body text-pretty text-foreground",
              classNames?.caption,
            )}
          >
            {current?.caption}
          </div>
          {showThumbnails && (
            <LightboxThumbnails
              items={items}
              index={index}
              onIndexChange={onIndexChange}
              classNames={classNames}
            />
          )}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
