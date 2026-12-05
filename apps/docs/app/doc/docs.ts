import type { ComponentType } from "react";

import { defaultLocale } from "../lib/locale";
import { track } from "../lib/track";
import type { ComponentDoc, ExampleRef } from "./define";

// As páginas de componente de todos os idiomas, um módulo por arquivo,
// carregado só quando a página abre.
const modules = import.meta.glob<{ default: ComponentDoc }>(
  "../../content/*/componentes/*.doc.{ts,tsx}",
);

function moduleKey(locale: string, slug: string): string | undefined {
  const base = `../../content/${locale}/componentes/${slug}.doc`;
  return [`${base}.ts`, `${base}.tsx`].find((key) => key in modules);
}

/**
 * O idioma de onde vem a página de um componente: o pedido, quando ele tem a
 * tradução; senão o pt-BR (a página abre com o aviso de fallback). Sem
 * página, `undefined`.
 */
export function componentDocLocale(locale: string, slug: string): string | undefined {
  if (moduleKey(locale, slug)) return locale;
  return moduleKey(defaultLocale, slug) ? defaultLocale : undefined;
}

const docs = new Map<string, Promise<ComponentDoc>>();

/**
 * O doc de um componente num idioma que o tem (`componentDocLocale`). A
 * promessa fica em cache e marcada: a que o loader esperou não suspende.
 */
export function loadComponentDoc(locale: string, slug: string): Promise<ComponentDoc> {
  const id = `${locale}:${slug}`;
  let pending = docs.get(id);
  if (!pending) {
    const key = moduleKey(locale, slug);
    if (!key)
      throw new Error(`Sem página de componente em content/${locale}/componentes/${slug}.doc.ts.`);
    pending = track(modules[key]().then((module) => module.default));
    docs.set(id, pending);
  }
  return pending;
}

const examples = new Map<string, Promise<{ default: ComponentType }>>();

/** O módulo de um exemplo do doc, em cache e marcado como o do doc. */
export function loadExampleRef(example: ExampleRef): Promise<{ default: ComponentType }> {
  let pending = examples.get(example.id);
  if (!pending) {
    pending = track(example.load());
    examples.set(example.id, pending);
  }
  return pending;
}

/** Todos os exemplos do doc, antes de desenhar (a página sai inteira no HTML). */
export async function preloadExamples(doc: ComponentDoc): Promise<void> {
  const { props, events = [], slots = [], examples: own } = doc.guide;
  await Promise.all(
    [...props, ...events, ...slots, ...own].map((section) => loadExampleRef(section.example)),
  );
}
