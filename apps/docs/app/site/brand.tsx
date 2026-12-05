import { Link } from "react-router";

import { useSiteLocale } from "../i18n";
import { pathFor } from "../lib/locale";

const brandUrl = (file: string) => `${import.meta.env.BASE_URL}brand/${file}`;

/**
 * A marca na barra do topo: o símbolo e o nome, que leva ao início. O nome
 * tem uma versão por tema; a classe do `<html>` escolhe, sem esperar o React.
 */
export function Brand() {
  const { locale, messages } = useSiteLocale();
  return (
    <Link
      to={pathFor("", locale)}
      aria-label={messages.brandHome}
      className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:focus-outline"
    >
      <img src={brandUrl("favicon-color.svg")} alt="" width={30} height={30} />
      <img
        src={brandUrl("wordmark-color.svg")}
        alt=""
        width={74}
        height={24}
        className="dark:hidden"
      />
      <img
        src={brandUrl("wordmark-dark.svg")}
        alt=""
        width={74}
        height={24}
        className="hidden dark:block"
      />
    </Link>
  );
}
