import type { ReactNode } from "react";

import { Button } from "../../actions/button/button";
import { ScrollRow, ScrollRowItem } from "../../shell/scroll-row/scroll-row";
import type { ClassNames } from "../../../lib/customization";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import type { LightboxItem, LightboxPart } from "./lightbox";
import type { LightboxZoom } from "./use-lightbox-zoom";

// As peças de dentro da galeria aberta: os botões de zoom, o slide e a faixa
// de miniaturas. Moram fora do `lightbox-view.tsx` só pelo tamanho.

type PartClasses = ClassNames<LightboxPart> | undefined;

// Os botões da faixa de cima: de ícone, redondos, na tinta do tema escuro.
function ToolbarButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      variant="text"
      color="neutral"
      size="icon"
      rounded="full"
      aria-label={label}
      disabled={disabled}
      // O foco fica no botão que chegou ao limite: as setas e o Esc seguem valendo.
      focusableWhenDisabled
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

/**
 * Os três botões do zoom (afastar, aproximar e ajustar à tela): o gesto
 * sempre tem botão junto. O que não tem para onde ir fica desabilitado, sem
 * sair do lugar.
 *
 * @internal
 */
export function LightboxToolbar({ zoom, className }: { zoom: LightboxZoom; className?: string }) {
  const { messages, icons } = useKit();
  return (
    <div
      role="group"
      data-slot="lightbox-toolbar"
      className={cn("flex items-center gap-1", className)}
    >
      <ToolbarButton
        label={messages.lightboxZoomOut}
        disabled={!zoom.canZoomOut}
        onClick={zoom.zoomOut}
      >
        {icons.zoomOut}
      </ToolbarButton>
      <ToolbarButton
        label={messages.lightboxZoomIn}
        disabled={!zoom.canZoomIn}
        onClick={zoom.zoomIn}
      >
        {icons.zoomIn}
      </ToolbarButton>
      <ToolbarButton
        label={messages.lightboxZoomReset}
        disabled={!zoom.zoomed}
        onClick={zoom.reset}
      >
        {icons.zoomReset}
      </ToolbarButton>
    </div>
  );
}

interface SlideProps {
  item: LightboxItem;
  active: boolean;
  /** A imagem à vista e as vizinhas carregam já; o resto, ao chegar. */
  eager: boolean;
  /** O zoom da galeria; `undefined` com o zoom desligado. */
  zoom: LightboxZoom | undefined;
  onDismiss: () => void;
  classNames: PartClasses;
}

/**
 * A caixa de uma imagem. A altura é a da tela menos a faixa de cima, a
 * legenda e as miniaturas: a imagem cabe inteira, sem rolar. Ampliada, a
 * imagem é recortada pela caixa.
 *
 * @internal
 */
export function LightboxSlide({ item, active, eager, zoom, onDismiss, classNames }: SlideProps) {
  const zoomed = (active && zoom?.zoomed) || undefined;
  return (
    <div
      data-slot="lightbox-slide"
      data-active={active || undefined}
      data-zoomed={zoomed}
      // O clique fora da imagem (na caixa do slide) fecha, como o fundo.
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
      className={cn(
        "flex h-[calc(100dvh-9rem-var(--lightbox-thumbnails,0px)-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] items-center justify-center overflow-hidden",
        classNames?.slide,
      )}
    >
      <img
        ref={active ? zoom?.imageRef : undefined}
        data-slot="lightbox-image"
        data-zoomed={zoomed}
        src={item.src}
        srcSet={item.srcSet}
        sizes={item.sizes}
        alt={item.alt}
        draggable={false}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={cn(
          "max-h-full max-w-full rounded-md object-contain select-none",
          // Ajustada, o dedo de lado troca de foto (a rolagem é do carrossel);
          // ampliada, todo gesto é do zoom.
          zoom &&
            "touch-pan-x data-panning:cursor-grabbing data-zoomed:cursor-grab data-zoomed:touch-none",
          classNames?.image,
        )}
      />
    </div>
  );
}

interface ThumbnailsProps {
  items: readonly LightboxItem[];
  index: number;
  onIndexChange: (index: number) => void;
  classNames: PartClasses;
}

/**
 * A faixa de miniaturas: uma por imagem, a da imagem à vista marcada e
 * trazida ao centro. É a `ScrollRow` do kit: uma parada de Tab, setas entre
 * as miniaturas, rolagem pelo gesto. Some quando a tela é baixa demais para
 * ela e a imagem juntas (celular deitado).
 *
 * @internal
 */
export function LightboxThumbnails({ items, index, onIndexChange, classNames }: ThumbnailsProps) {
  const { messages } = useKit();
  return (
    <div
      data-slot="lightbox-thumbnails"
      className={cn(
        "flex h-(--lightbox-thumbnails) shrink-0 items-center px-2 md:px-4 [@media(max-height:30rem)]:hidden",
        classNames?.thumbnails,
      )}
    >
      <ScrollRow
        label={messages.lightboxThumbnails}
        value={String(index)}
        onValueChange={(value) => onIndexChange(Number(value))}
        centerActive
        arrows="never"
        gap="sm"
        className="w-full min-w-0"
        classNames={{ list: "justify-center" }}
      >
        {items.map((item, position) => (
          <ScrollRowItem key={`${item.src}-${position}`} value={String(position)}>
            {({ selected, select }) => (
              <button
                type="button"
                data-slot="lightbox-thumbnail"
                data-active={selected || undefined}
                aria-current={selected ? "true" : undefined}
                aria-label={messages.lightboxThumbnail(position + 1, items.length, item.alt)}
                onClick={select}
                className={cn(
                  "size-14 shrink-0 cursor-pointer overflow-hidden rounded-sm border-2 border-transparent opacity-60 outline-none",
                  "transition-[opacity,border-color] duration-(--duration-fast) ease-enter",
                  "hover:opacity-100 focus-visible:focus-outline data-active:border-foreground data-active:opacity-100",
                  classNames?.thumbnail,
                )}
              >
                <img
                  src={item.thumb ?? item.src}
                  alt=""
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                />
              </button>
            )}
          </ScrollRowItem>
        ))}
      </ScrollRow>
    </div>
  );
}
