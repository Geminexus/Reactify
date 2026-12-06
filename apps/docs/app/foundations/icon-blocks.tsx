import { defaultIcons, kitIconNames } from "@geminexus/reactify/lib/icons";
import { Input } from "@geminexus/reactify/primitives/input";
import { isValidElement, useId, useState, type ComponentType, type ReactNode } from "react";

import { useSiteLocale } from "../i18n";
import { ScrollTable } from "../site/mdx-components";

// Os blocos vivos da página de Ícones (`content/<idioma>/recursos/icones.mdx`):
// o catálogo vem de `icon-catalog.ts`; os rótulos e o uso de cada papel, do dicionário do site.

/** Um ícone do catálogo: o componente, o nome e o uso recomendado. */
export interface CatalogIcon {
  Icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  name: string;
  use: string;
}

// Busca sem acento e sem caixa: "configuracao" acha "configuração".
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** Catálogo pesquisável por nome ou por uso. */
export function IconCatalog({ icons }: { icons: readonly CatalogIcon[] }) {
  const text = useSiteLocale().messages.foundations.icons;
  const inputId = useId();
  const [query, setQuery] = useState("");
  const term = normalize(query.trim());
  const matches = icons.filter(({ name, use }) => normalize(`${name} ${use}`).includes(term));
  return (
    <div className="not-prose my-4 flex flex-col gap-3">
      <label htmlFor={inputId} className="text-ui text-foreground">
        {text.search}
      </label>
      <Input
        id={inputId}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={text.searchPlaceholder}
        className="max-w-sm"
      />
      <p role="status" className="m-0 text-meta text-muted-foreground">
        {text.count(matches.length)}
      </p>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-3 p-0">
        {matches.map(({ Icon, name, use }) => (
          <li
            key={name}
            className="flex items-center gap-3 rounded-md border border-border bg-card p-3"
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            <div className="flex min-w-0 flex-col">
              <code className="font-mono text-meta [overflow-wrap:anywhere] text-foreground">
                {name}
              </code>
              <span className="text-meta text-muted-foreground">{use}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// O nome do componente do ícone padrão (o `displayName` do lucide, como
// "ChevronDown"): dá à coluna "Padrão" um texto, visível e lido pelo leitor
// de tela, além do desenho.
function iconComponentName(node: ReactNode): string | undefined {
  if (!isValidElement(node)) return undefined;
  const type = node.type as { displayName?: unknown };
  return typeof type.displayName === "string" ? type.displayName : undefined;
}

/** As chaves de `KitIcons`, o ícone padrão de cada uma e onde aparece. */
export function IconRoles() {
  const text = useSiteLocale().messages.foundations.icons;
  return (
    <ScrollTable>
      <thead>
        <tr className="border-b border-border text-left text-meta text-muted-foreground">
          <th scope="col" className="px-3 py-2 font-semibold">
            {text.columns.key}
          </th>
          <th scope="col" className="px-3 py-2 font-semibold">
            {text.columns.standard}
          </th>
          <th scope="col" className="px-3 py-2 font-semibold">
            {text.columns.where}
          </th>
        </tr>
      </thead>
      <tbody>
        {kitIconNames.map((key) => {
          // Ícone sem `displayName` fica só com o desenho, sem `<code>` vazio.
          const componentName = iconComponentName(defaultIcons[key]);
          return (
            <tr key={key} className="align-top">
              <td className="px-3 py-2 font-mono text-meta">{key}</td>
              <td className="px-3 py-2">
                <span className="inline-flex items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0">
                  {defaultIcons[key]}
                  {componentName && (
                    <code className="font-mono text-meta text-muted-foreground">
                      {componentName}
                    </code>
                  )}
                </span>
              </td>
              <td className="px-3 py-2">{text.roles[key]}</td>
            </tr>
          );
        })}
      </tbody>
    </ScrollTable>
  );
}
