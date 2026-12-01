import { useState } from "react";
import { XIcon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { Dialog, type DialogProps } from "../dialog/dialog";
import { useAttemptClose } from "../use-attempt-close";
import { useKit } from "../../../lib/kit-provider";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "../../../primitives/drawer";

export type ResponsiveDialogProps = DialogProps;

// Mesmo corte do `useIsMobile` (md = 768px).
const MOBILE_QUERY = "(max-width: 767px)";

function readIsMobile() {
  // Sem `window` ou `matchMedia` (SSR, ambiente de teste): desktop.
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(MOBILE_QUERY).matches;
}

/**
 * Diálogo no desktop (a partir de `md`) e bottom-sheet no celular. O
 * `onAttemptClose` vale para toda via de fechar nas duas formas, inclusive
 * arrastar o bottom-sheet para baixo.
 *
 * O modo é decidido uma vez, ao abrir (lido de `matchMedia` na hora, sem
 * quadro extra de Dialog), e fica até a próxima abertura: girar a tela ou redimensionar
 * com o diálogo aberto não troca Dialog por Drawer, então o que a pessoa
 * digitou não se perde. O gesto "voltar" do celular não é interceptado: o kit
 * não conhece o router, então ele é responsabilidade da tela/rota.
 */
export function ResponsiveDialog(props: ResponsiveDialogProps) {
  const { open, onOpenChange, onAttemptClose } = props;
  const [isMobile, setIsMobile] = useState(readIsMobile);
  const [wasOpen, setWasOpen] = useState(open);
  const handleOpenChange = useAttemptClose(onOpenChange, onAttemptClose);
  const { messages } = useKit();

  // Ajuste de estado durante o render: o modo só é relido na abertura. Ao
  // fechar ele permanece, então a animação de saída termina no mesmo modo.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setIsMobile(readIsMobile());
  }

  if (!isMobile) return <Dialog {...props} />;

  const { title, description, children, footer } = props;
  return (
    <Drawer open={open} onOpenChange={handleOpenChange} showSwipeHandle>
      <DrawerContent>
        <DrawerHeader className="relative pr-14 pb-2 text-left">
          <DrawerTitle className="text-title leading-snug text-balance">{title}</DrawerTitle>
          {description && (
            <DrawerDescription className="text-left">{description}</DrawerDescription>
          )}
          <DrawerClose
            render={
              <Button
                variant="text"
                color="neutral"
                size="icon"
                aria-label={messages.close}
                className="absolute top-2 right-2"
              />
            }
          >
            <XIcon aria-hidden />
          </DrawerClose>
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2">{children}</div>
        {footer && <DrawerFooter className="pt-2">{footer}</DrawerFooter>}
      </DrawerContent>
    </Drawer>
  );
}
