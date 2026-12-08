// Decorator das stories que medem a UI no maior degrau de tamanho da pessoa
// (`x-large`). O tamanho é preferência da pessoa, não chave do `createKit`: o
// decorator a troca pelo `setPreference` (o provider escreve `data-size` no
// `<html>`, e assume o `<html>` ao montar: um `data-size` escrito à mão antes
// dele sai) e devolve o valor anterior ao sair. Só para a bancada.
import type { Decorator } from "@storybook/react-vite";
import { useKitPreferences } from "@geminexus/reactify/lib/kit-provider";
import { useLayoutEffect } from "react";

function XLargeSize({ children }: { children: React.ReactNode }) {
  const { preferences, setPreference } = useKitPreferences();
  const before = preferences.size;
  useLayoutEffect(() => {
    setPreference("size", "x-large");
    return () => setPreference("size", before);
    // Só ao montar e desmontar: o valor de antes é o da montagem.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <>{children}</>;
}

export const withXLargeSize: Decorator = (Story) => (
  <XLargeSize>
    <Story />
  </XLargeSize>
);
