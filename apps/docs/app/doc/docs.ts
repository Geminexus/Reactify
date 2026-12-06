import type { ComponentType } from "react";

import { defaultLocale } from "../lib/locale";
import { track } from "../lib/track";
import type { ComponentDoc, ExampleRef } from "./define";
import type { PrimitiveFamilyDoc } from "./primitive-family";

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

// As páginas de família de primitivos (V13b), do mesmo jeito.
const familyModules = import.meta.glob<{ default: PrimitiveFamilyDoc }>(
  "../../content/*/primitivos/*.doc.{ts,tsx}",
);

function familyKey(locale: string, slug: string): string | undefined {
  const base = `../../content/${locale}/primitivos/${slug}.doc`;
  return [`${base}.ts`, `${base}.tsx`].find((key) => key in familyModules);
}

/** O idioma de onde vem a página de uma família de primitivos (como `componentDocLocale`). */
export function primitiveFamilyLocale(locale: string, slug: string): string | undefined {
  if (familyKey(locale, slug)) return locale;
  return familyKey(defaultLocale, slug) ? defaultLocale : undefined;
}

const families = new Map<string, Promise<PrimitiveFamilyDoc>>();

/** O doc de uma família de primitivos num idioma que o tem, em cache e marcado. */
export function loadPrimitiveFamily(locale: string, slug: string): Promise<PrimitiveFamilyDoc> {
  const id = `${locale}:${slug}`;
  let pending = families.get(id);
  if (!pending) {
    const key = familyKey(locale, slug);
    if (!key)
      throw new Error(`Sem página de primitivos em content/${locale}/primitivos/${slug}.doc.ts.`);
    pending = track(familyModules[key]().then((module) => module.default));
    families.set(id, pending);
  }
  return pending;
}

let familySlugs: Promise<Record<string, string>> | undefined;

/**
 * A família de cada primitivo com seção numa página (`Input` → `entradas`),
 * das páginas do pt-BR (o slug é o mesmo em todo idioma). Para ligar um
 * primitivo à página onde ele aparece, que é a da família (V13b).
 */
export function primitiveFamilySlugs(): Promise<Record<string, string>> {
  familySlugs ??= Promise.all(
    Object.keys(familyModules)
      .filter((key) => key.startsWith(`../../content/${defaultLocale}/`))
      .map((key) => familyModules[key]().then((module) => module.default)),
  ).then((families) =>
    Object.fromEntries(
      families.flatMap((family) =>
        family.sections.flatMap((section) => section.api.map((name) => [name, family.slug])),
      ),
    ),
  );
  return familySlugs;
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
export async function preloadExamples(doc: ComponentDoc | PrimitiveFamilyDoc): Promise<void> {
  const sections =
    "guide" in doc
      ? [
          ...(doc.members ?? []),
          ...doc.guide.props,
          ...(doc.guide.events ?? []),
          ...(doc.guide.slots ?? []),
          ...doc.guide.examples,
        ]
      : doc.sections;
  await Promise.all(sections.map((section) => loadExampleRef(section.example)));
}
