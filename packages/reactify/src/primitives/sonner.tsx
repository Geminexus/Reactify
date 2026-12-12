import { useContext, useLayoutEffect } from "react";
import type { ToasterProps } from "sonner";

import { warnOnce } from "../lib/dev-warning";
import { SonnerView } from "../lib/sonner-view";
import { registerToasterHost, ToasterMountedContext } from "../lib/toaster-mounted";

/**
 * Primitivo: o host do `sonner` com as cores dos tokens. Prefira o `Toaster`
 * e o `toast` de `components/feedback/toast` (cartão do kit, tons, ação,
 * `toast.promise`, tema do `KitProvider`); use o primitivo só para toasts do
 * próprio `sonner`. Dentro de um `KitProvider` que já monta o host, não
 * desenha nada e avisa no console. Conta os hosts montados: sem nenhum, o
 * `toast` avisa que não há onde aparecer.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  const mountedByProvider = useContext(ToasterMountedContext);
  // No efeito de layout: roda antes de qualquer efeito comum, então um
  // `toast()` disparado na montagem de um filho já encontra o host.
  useLayoutEffect(() => {
    if (mountedByProvider) return;
    return registerToasterHost(props.duration);
  }, [mountedByProvider, props.duration]);
  if (mountedByProvider) {
    warnOnce(
      "Toaster: o KitProvider já monta o Toaster; tire o seu ou passe `toaster={false}` ao KitProvider.",
    );
    return null;
  }
  return <SonnerView {...props} />;
};

export { Toaster };
