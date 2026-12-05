import { Button } from "@geminexus/reactify/components/actions/button/button";
import { AppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell";
import { Container } from "@geminexus/reactify/components/shell/row/row";
import { ChevronRightIcon } from "lucide-react";
import { useMemo } from "react";

import { useSiteLocale } from "../i18n";
import { buildNav } from "../lib/nav";
import { contentEntries } from "../site/content";
import { SiteAppBar } from "../site/site-app-bar";

// Início provisório: a marca, a frase do kit e os dois caminhos. A home
// completa (comando de instalação, tela montada com o kit) vem com as
// páginas de prova.
export default function Home() {
  const { locale, messages } = useSiteLocale();
  const nav = useMemo(() => buildNav(contentEntries, locale), [locale]);
  const firstOf = (id: string) =>
    nav.find((section) => section.id === id)?.groups[0]?.links[0]?.href;
  const start = firstOf("comecar");
  const components = firstOf("componentes");

  return (
    <AppShell appBar={<SiteAppBar sections={nav} />} scroll="document">
      <title>{`Reactify · ${messages.heroTitle}`}</title>
      <meta name="description" content={messages.heroBody} />
      <Container
        width="contained"
        className="flex flex-col items-center py-16 text-center md:py-24"
      >
        <img
          src={`${import.meta.env.BASE_URL}brand/icon-color.svg`}
          alt=""
          width={144}
          height={144}
          className="size-28 md:size-36"
        />
        <h1 className="mt-8 max-w-[18ch] text-display text-balance text-foreground">
          {messages.heroTitle}
        </h1>
        <p className="mt-4 max-w-[58ch] text-body text-pretty text-muted-foreground">
          {messages.heroBody}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {start && (
            <Button
              href={start}
              size="lg"
              variant="flat"
              color="primary"
              appendIcon={<ChevronRightIcon aria-hidden />}
            >
              {messages.getStarted}
            </Button>
          )}
          {components && (
            <Button href={components} size="lg" variant="outlined" color="neutral">
              {messages.seeComponents}
            </Button>
          )}
        </div>
      </Container>
    </AppShell>
  );
}
