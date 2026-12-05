import { AppBar } from "@geminexus/reactify/components/shell/app-bar/app-bar";
import { Link } from "react-router";

import { useSiteLocale } from "../i18n";
import type { NavSection } from "../lib/nav";
import { Brand } from "./brand";
import { LocaleSwitcher } from "./locale-switcher";
import { SearchButton } from "./search-button";
import { ThemeToggle } from "./theme-toggle";

export interface SiteAppBarProps {
  /**
   * As seções como links na barra (a página inicial, que não tem o menu
   * lateral). Cada link leva à primeira página da seção.
   */
  sections?: NavSection[];
}

/**
 * A barra do topo do site: a marca, a busca e o tema. Nas páginas da doc a
 * busca alinha com a coluna do conteúdo (a marca ocupa a largura do menu
 * lateral, a partir de `md`).
 */
export function SiteAppBar({ sections }: SiteAppBarProps) {
  const { messages } = useSiteLocale();
  return (
    <AppBar
      brand={<Brand />}
      // A marca segue à vista no celular, ao lado do botão do menu.
      classNames={{
        brand: sections ? "flex" : "flex md:w-[calc(var(--drawer-width)+0.25rem)]",
      }}
      actions={
        <>
          <LocaleSwitcher />
          <ThemeToggle />
        </>
      }
    >
      {sections && (
        <nav aria-label={messages.sectionsNav} className="me-4 hidden gap-1 lg:flex">
          {sections.map((section) => (
            <Link
              key={section.id}
              to={section.groups[0].links[0].href}
              className="rounded-md px-3 py-1.5 text-ui text-foreground hover:bg-accent focus-visible:focus-outline"
            >
              {messages.sections[section.id]}
            </Link>
          ))}
        </nav>
      )}
      <div
        className={
          sections ? "flex flex-1 justify-end" : "flex flex-1 justify-end md:justify-start"
        }
      >
        <SearchButton />
      </div>
    </AppBar>
  );
}
