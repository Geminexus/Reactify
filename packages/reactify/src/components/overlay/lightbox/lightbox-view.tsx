import { useEffect, useRef, type KeyboardEvent } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";

import { Button } from "../../actions/button/button";
import { Carousel } from "../../content/carousel/carousel";
import { useAnnounce } from "../../../lib/announcer";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import type { LightboxViewProps } from "./lightbox";

/**
 * A galeria aberta: um diálogo de tela cheia no tema escuro (qualquer que
 * seja o tema da página, a imagem pede fundo escuro), com o `Carousel` do kit
 * por dentro (setas, gesto e encaixe são dele). Baixada sob demanda pelo
 * `Lightbox`.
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
  loop = false,
  label,
  className,
  classNames,
  rootProps,
}: LightboxViewProps) {
  const { messages, icons } = useKit();
  const announce = useAnnounce();
  const count = items.length;
  const single = count <= 1;
  const current = items[index];
  const closeRef = useRef<HTMLButtonElement>(null);

  // A posição nova é dita ao leitor de tela (as setas não movem o foco).
  const announced = useRef(index);
  useEffect(() => {
    if (!open || single || announced.current === index) return;
    announced.current = index;
    announce(messages.carouselSlide(index + 1, count));
  }, [open, single, index, count, announce, messages]);

  const go = (target: number) => {
    const next = loop ? (target + count) % count : Math.min(Math.max(0, target), count - 1);
    if (next !== index) onIndexChange(next);
  };

  // ← e →, Home e End valem na galeria inteira, onde quer que o foco esteja;
  // na captura, para o carrossel de dentro não andar junto.
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (single) return;
    const targets: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: count - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    go(target);
  };

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) onExited();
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
          aria-label={label ?? messages.lightbox}
          initialFocus={closeRef}
          onKeyDownCapture={(event) => {
            rootProps.onKeyDownCapture?.(event);
            keys(event);
          }}
          className={cn(
            "dark motion-overlay fixed inset-0 z-50 flex flex-col text-foreground outline-none",
            // A área segura do aparelho (entalhe, barra de gestos).
            "pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]",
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
              <div
                key={`${item.src}-${position}`}
                data-slot="lightbox-slide"
                data-active={position === index || undefined}
                // O clique fora da imagem (na caixa do slide) fecha, como o fundo.
                onClick={(event) => {
                  if (event.target === event.currentTarget) onOpenChange(false);
                }}
                className={cn(
                  // A altura é a da tela menos a faixa de cima e a da legenda:
                  // a imagem cabe inteira, sem rolar.
                  "flex h-[calc(100dvh-9rem-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] items-center justify-center",
                  classNames?.slide,
                )}
              >
                <img
                  data-slot="lightbox-image"
                  src={item.src}
                  srcSet={item.srcSet}
                  sizes={item.sizes}
                  alt={item.alt}
                  draggable={false}
                  // A imagem à vista e as vizinhas carregam já; o resto, ao chegar.
                  loading={Math.abs(position - index) <= 1 ? "eager" : "lazy"}
                  decoding="async"
                  className={cn(
                    "max-h-full max-w-full rounded-md object-contain select-none",
                    classNames?.image,
                  )}
                />
              </div>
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
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
