import { Button } from "@geminexus/reactify/components/actions/button/button";
import { CodeBlock } from "@geminexus/reactify/components/content/code-block/code-block";
import { AppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell";
import { Container } from "@geminexus/reactify/components/shell/row/row";
import { CodeBlockCopyButton } from "@geminexus/reactify/primitives/code-block";
import { ChevronRightIcon } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { Link } from "react-router";

import { siteCatalog } from "../catalog/site-catalog";
import { byConfigCode, byPieceCode, OrderSample } from "../home/order-sample";
import { pageTitle, useSiteLocale } from "../i18n";
import { pathFor } from "../lib/locale";
import { buildNav } from "../lib/nav";
import { contentEntries } from "../site/content";
import { SiteAppBar } from "../site/site-app-bar";

const INSTALL = "pnpm add @geminexus/reactify";

/** Quantas peças cada cartão de categoria cita antes de "…". */
const NAMES_PER_CATEGORY = 5;

// Título de seção da página inicial, com a frase logo abaixo.
function SectionHeading({ id, title, body }: { id: string; title: string; body?: string }) {
  return (
    <>
      <h2 id={id} className="text-section text-balance text-foreground">
        {title}
      </h2>
      {body && <p className="mt-2 max-w-[62ch] text-body text-muted-foreground">{body}</p>}
    </>
  );
}

// O painel do resultado com a mesma moldura do `CodeBlock` ao lado (fio,
// raio, fundo e o título no mesmo lugar): os três leem como um conjunto.
function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-input dark:bg-input/30">
      <h3 className="m-0 px-4 pt-4 text-sm font-medium text-foreground">{title}</h3>
      {children}
    </div>
  );
}

// O comando de instalação, com o botão de copiar.
function InstallCommand() {
  const { messages } = useSiteLocale();
  return (
    <div
      role="group"
      aria-label={messages.homePage.install}
      className="flex min-h-11 w-full max-w-sm items-center gap-3 rounded-lg border border-border bg-card py-1 ps-4 pe-1 text-start"
    >
      {/* Quebra em vez de rolar: faixa rolável sem foco o teclado não alcança. */}
      <code className="min-w-0 flex-1 font-mono text-ui [overflow-wrap:anywhere] text-foreground">
        <span aria-hidden className="text-muted-foreground select-none">
          ${" "}
        </span>
        {INSTALL}
      </code>
      <CodeBlockCopyButton
        value={INSTALL}
        aria-label={messages.homePage.copyInstall}
        className="size-11 shrink-0 text-muted-foreground sm:size-9"
      />
    </div>
  );
}

// Os arquivos para agentes, com o endereço real (com a base do site).
function AgentFiles() {
  const { messages } = useSiteLocale();
  const text = messages.homePage.agents.files;
  const base = import.meta.env.BASE_URL;
  const files = [
    { path: "llms.txt", text: text.index },
    { path: "llms-full.txt", text: text.full },
    { path: "api/Button.json", text: text.api },
  ];
  return (
    <ul className="m-0 flex min-w-0 grow basis-full list-none flex-col border-t border-border p-0 md:basis-[30rem]">
      {files.map((file) => (
        <li
          key={file.path}
          className="flex flex-col gap-1 border-b border-border py-3.5 sm:flex-row sm:items-baseline sm:gap-4"
        >
          <a
            href={`${base}${file.path}`}
            className="shrink-0 self-start rounded-xs sm:w-48 font-mono text-ui font-semibold text-foreground underline decoration-primary-outline/40 underline-offset-3 hover:text-primary-outline hover:decoration-primary-outline focus-visible:focus-outline"
          >
            /{file.path}
          </a>
          <span className="text-ui text-muted-foreground">{file.text}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * A página inicial: a frase do kit, os dois caminhos e a instalação; a mesma
 * tela por configuração e peça por peça, montada com o kit; as categorias de
 * componentes; e os arquivos para agentes.
 */
export default function Home() {
  const { locale, messages } = useSiteLocale();
  const nav = useMemo(() => buildNav(contentEntries, locale), [locale]);
  const catalog = useMemo(() => siteCatalog(locale), [locale]);
  const firstOf = (id: string) =>
    nav.find((section) => section.id === id)?.groups[0]?.links[0]?.href;
  const start = firstOf("comecar");
  const allComponents = pathFor("componentes", locale);
  const text = messages.homePage;

  return (
    <AppShell appBar={<SiteAppBar sections={nav} />} scroll="document">
      <title>{pageTitle(messages)}</title>
      <meta name="description" content={messages.heroBody} />
      <Container width="contained">
        <section className="flex flex-col items-center pt-14 pb-16 text-center md:pt-20 md:pb-22">
          <img
            src={`${import.meta.env.BASE_URL}brand/icon-color.svg`}
            alt=""
            width={176}
            height={176}
            className="size-28 md:size-44"
          />
          {/* O título da home é maior que o `text-display` das páginas: é a vitrine. */}
          <h1 className="mt-8 max-w-[18ch] text-hero-compact text-balance text-foreground md:mt-9 md:text-hero">
            {messages.heroTitle}
          </h1>
          <p className="mt-4 max-w-[58ch] text-body text-pretty text-muted-foreground md:mt-5">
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
            {/* "Todos os componentes" sempre existe (a lista sai do ApiDoc). */}
            <Button href={allComponents} size="lg" variant="outlined" color="neutral">
              {messages.seeComponents}
            </Button>
          </div>
          <div className="mt-6 flex w-full flex-col items-center gap-2">
            <InstallCommand />
            {start && (
              <p className="m-0 text-meta text-muted-foreground">
                {text.installRest}{" "}
                <Link
                  to={start}
                  className="rounded-xs font-medium text-primary-outline underline decoration-primary-outline/40 underline-offset-3 hover:decoration-primary-outline focus-visible:focus-outline"
                >
                  {text.installGuide}
                </Link>
              </p>
            )}
          </div>
        </section>

        <section aria-labelledby="modos" className="border-t border-border py-12 md:py-14">
          <SectionHeading id="modos" title={text.modes.title} body={text.modes.body} />
          <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <CodeBlock
              code={byConfigCode}
              language="tsx"
              title={text.modes.byConfig}
              className="min-w-0"
            />
            <CodeBlock
              code={byPieceCode}
              language="tsx"
              title={text.modes.byPiece}
              className="min-w-0"
            />
            <Panel title={text.modes.result}>
              <div className="p-4">
                <OrderSample />
              </div>
            </Panel>
          </div>
        </section>

        <section aria-labelledby="categorias" className="border-t border-border py-12 md:py-14">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <SectionHeading id="categorias" title={text.categories.title} />
            <Link
              to={allComponents}
              className="rounded-xs text-ui font-semibold text-primary-outline underline decoration-primary-outline/40 underline-offset-3 hover:decoration-primary-outline focus-visible:focus-outline"
            >
              {text.categories.all}
            </Link>
          </div>
          <ul className="m-0 mt-6 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {catalog.map((group) => {
              const names = group.items.slice(0, NAMES_PER_CATEGORY).map((item) => item.name);
              const more = group.items.length > NAMES_PER_CATEGORY ? ", …" : "";
              return (
                <li key={group.id} className="flex">
                  <Link
                    to={`${allComponents}#${group.id}`}
                    className="group flex w-full flex-col gap-1 rounded-lg border border-border bg-card p-4 transition-colors duration-(--duration-fast) hover:border-primary-outline/60 hover:bg-accent focus-visible:focus-outline"
                  >
                    <span className="flex items-baseline justify-between gap-2 text-title text-foreground group-hover:text-primary-outline">
                      {messages.groups[group.id]}
                      <span className="text-meta font-normal text-muted-foreground tabular-nums">
                        {group.items.length}
                      </span>
                    </span>
                    <span className="text-ui text-pretty text-muted-foreground">
                      {names.join(", ")}
                      {more}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          aria-labelledby="agentes"
          className="flex flex-wrap gap-x-10 gap-y-6 border-t border-border pt-12 pb-16 md:pt-14 md:pb-20"
        >
          <div className="min-w-0 grow basis-full md:basis-80">
            <SectionHeading id="agentes" title={text.agents.title} body={text.agents.body} />
          </div>
          <AgentFiles />
        </section>
      </Container>
      <footer className="border-t border-border">
        <Container
          width="contained"
          className="flex flex-wrap justify-between gap-4 py-6 text-meta text-muted-foreground"
        >
          <span>
            {messages.siteName} · {messages.license}
          </span>
          <span>{messages.languageName}</span>
        </Container>
      </footer>
    </AppShell>
  );
}
