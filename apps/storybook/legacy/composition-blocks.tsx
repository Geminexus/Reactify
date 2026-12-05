import { ArrowRightIcon, SettingsIcon } from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Popover } from "@geminexus/reactify/components/overlay/popover/popover";

// Os exemplos ficam em TSX, não no MDX: lá o `<a>` escrito à mão vira o link
// da prosa do Storybook, que descarta a classe e os atributos do Button. O
// `sb-unstyled` tira o exemplo da cor e do sublinhado de link da prosa.

/** Button que desenha um `<a>`, com o visual da variante. */
export function ButtonAsLink() {
  return (
    <div className="sb-unstyled flex flex-wrap gap-3">
      <Button
        variant="outlined"
        nativeButton={false}
        // Na vitrine o link não sai da página.
        render={<a href="#pedidos" onClick={(event) => event.preventDefault()} />}
        appendIcon={<ArrowRightIcon />}
      >
        Ver todos os pedidos
      </Button>
    </div>
  );
}

/** Popover com um Button como gatilho: o gatilho é o próprio botão, sem invólucro. */
export function ButtonAsTrigger() {
  return (
    <div className="sb-unstyled flex flex-wrap gap-3">
      <Popover
        title="Preferências da lista"
        description="Escolha as colunas visíveis."
        trigger={<Button prependIcon={<SettingsIcon />}>Preferências</Button>}
      />
    </div>
  );
}
