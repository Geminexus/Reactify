import { ActionMenu } from "@geminexus/reactify/components/actions/action-menu/action-menu";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { LanguagesIcon } from "lucide-react";
import { useLocation } from "react-router";

import { siteMessages, useSiteLocale } from "../i18n";
import { locales, pathFor, resolvePath } from "../lib/locale";
import { availablePages } from "./content";

/**
 * O seletor de idioma: só aparece com dois ou mais idiomas ativos. Cada
 * opção leva à mesma página no outro idioma (que cai no pt-BR, com aviso,
 * enquanto não houver tradução).
 */
export function LocaleSwitcher() {
  const { messages } = useSiteLocale();
  const { pathname } = useLocation();
  if (locales.length < 2) return null;
  const { slug } = resolvePath(pathname, availablePages);
  return (
    <ActionMenu
      label={messages.language}
      trigger={
        <Button size="icon" variant="text" aria-label={messages.language}>
          <LanguagesIcon aria-hidden />
        </Button>
      }
      actions={locales.map((locale) => ({
        id: locale,
        label: siteMessages(locale).languageName,
        href: pathFor(slug, locale),
      }))}
    />
  );
}
