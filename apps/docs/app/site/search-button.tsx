import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Kbd } from "@geminexus/reactify/primitives/kbd";
import { SearchIcon } from "lucide-react";

import { useSiteLocale } from "../i18n";

/**
 * O botão da busca na barra do topo: campo largo a partir de `md`, só o ícone
 * no celular. A busca (a `CommandPalette` com o índice do build) ainda não
 * existe: o botão fica desabilitado com o motivo.
 */
export function SearchButton() {
  const { messages } = useSiteLocale();
  return (
    <>
      <Button
        variant="outlined"
        color="neutral"
        disabled={messages.searchUnavailable}
        prependIcon={<SearchIcon aria-hidden />}
        className="hidden w-80 max-w-full justify-start font-normal text-muted-foreground md:inline-flex"
      >
        {messages.search}
        <Kbd className="ms-auto">{messages.searchShortcut}</Kbd>
      </Button>
      <Button
        size="icon"
        variant="text"
        aria-label={messages.search}
        disabled={messages.searchUnavailable}
        className="md:hidden"
      >
        <SearchIcon aria-hidden />
      </Button>
    </>
  );
}
