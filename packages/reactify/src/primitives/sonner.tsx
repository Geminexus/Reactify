import { Toaster as Sonner, type ToasterProps } from "sonner";
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react";

import { cn } from "../lib/utils";
import { useKit } from "../lib/kit-provider";

// O tema chega por prop (o app passa `theme`); sem `next-themes`, que o app não usa.
const Toaster = ({ ...props }: ToasterProps) => {
  const { messages } = useKit();
  return (
    <Sonner
      theme="system"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin motion-reduce:animate-none" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius-xl)",
        } as React.CSSProperties
      }
      // Arrastar para o lado dispensa (gesto do próprio sonner); na vertical não,
      // para não disputar com a rolagem. O botão de fechar fica sempre junto.
      swipeDirections={["left", "right"]}
      closeButton
      toastOptions={{
        closeButtonAriaLabel: messages.closeNotification,
        classNames: {
          // O CSS do sonner fixa 400ms; aqui as transições passam a ler os
          // tokens (e zeram com movimento reduzido). Entrar usa a duração base;
          // sair (dispensar, tempo esgotado, botão, arrasto) usa a rápida, que
          // termina antes de o sonner desmontar o toast (200ms).
          // `w-(--width)` e `group/toast`: o toast sem estilo do sonner (o
          // `toast.custom`, que o `toast` do kit usa) não ganha largura nem
          // esconde o conteúdo quando fica atrás na pilha; quem desenha o
          // conteúdo lê o estado da pilha pelo grupo. Abaixo de 600px a
          // largura vem do próprio sonner.
          toast: cn(
            "cn-toast group/toast w-(--width)",
            "[transition-duration:var(--duration-base)]! [transition-timing-function:var(--ease-enter)]!",
            "data-[removed=true]:[transition-duration:var(--duration-fast)]! data-[removed=true]:[transition-timing-function:var(--ease-exit)]!",
            "data-[swipe-out=true]:[animation-duration:var(--duration-fast)]!",
          ),
          // Pílula de 24px com área de toque de 44px; as cores seguem as
          // variáveis `--normal-*` do toast.
          closeButton:
            "size-6! rounded-full! after:absolute after:-inset-2.5 [transition-duration:var(--duration-fast)]! [transition-timing-function:var(--ease-enter)]! focus-visible:focus-outline! [&_svg]:size-3.5",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
