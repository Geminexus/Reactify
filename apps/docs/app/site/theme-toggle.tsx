import { Button } from "@geminexus/reactify/components/actions/button/button";
import { useTheme } from "@geminexus/reactify/lib/theme";
import { MoonIcon, SunIcon } from "lucide-react";

import { useSiteLocale } from "../i18n";

/**
 * Alterna o tema claro e escuro do site (a escolha fica gravada). O ícone
 * segue a classe do `<html>`: sai certo já no HTML pré-renderizado.
 */
export function ThemeToggle() {
  const { toggleTheme } = useTheme();
  const { messages } = useSiteLocale();
  return (
    <Button size="icon" variant="text" aria-label={messages.toggleTheme} onClick={toggleTheme}>
      <MoonIcon aria-hidden className="dark:hidden" />
      <SunIcon aria-hidden className="hidden dark:block" />
    </Button>
  );
}
