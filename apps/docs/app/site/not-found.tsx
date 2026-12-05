import { Button } from "@geminexus/reactify/components/actions/button/button";
import { AppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell";
import { Page } from "@geminexus/reactify/components/shell/page/page";

import { pageTitle, useSiteLocale } from "../i18n";
import { pathFor } from "../lib/locale";
import { SiteAppBar } from "./site-app-bar";

/** Página de endereço inexistente (`notFound`) ou de erro ao abrir (`error`). */
export function NotFound({ kind }: { kind: "notFound" | "error" }) {
  const { locale, messages } = useSiteLocale();
  const title = kind === "notFound" ? messages.notFoundTitle : messages.errorTitle;
  return (
    <AppShell appBar={<SiteAppBar />} scroll="document">
      <title>{pageTitle(messages, title)}</title>
      <Page
        width="narrow"
        title={title}
        description={kind === "notFound" ? messages.notFoundBody : messages.errorBody}
      >
        <Button href={pathFor("", locale)}>{messages.backHome}</Button>
      </Page>
    </AppShell>
  );
}
