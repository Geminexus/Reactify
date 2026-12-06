// Captura canônica das páginas do site, para conferir layout sem escrever
// script temporário: cada página em cada largura e tema vira um PNG em
// `.cache/shots/`, e o resumo no fim lista rolagem lateral e erro de console.
// Roda pelo `make docs:shots PAGES="…"`, com o `make docs:up` de pé.
//
// Variáveis: PAGES (obrigatória, caminhos separados por espaço), WIDTHS
// (padrão "390 820 1440"), THEMES (padrão "light dark"), BASE (padrão
// http://localhost:16108) e FULL ("0" captura só a primeira tela).
import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

/** Altura da janela por largura: celular, tablet e desktop comuns. */
const heightOf = (width) => (width <= 480 ? 844 : width <= 1024 ? 1180 : 900);

/** Nome do arquivo: o caminho vira slug (`/componentes/page` → `componentes-page`). */
export function shotName(page, width, theme) {
  const slug = page.replace(/^\/+|\/+$/g, "").replace(/[^a-z0-9]+/gi, "-") || "inicio";
  return `${slug}--${width}-${theme}.png`;
}

function list(value, fallback) {
  const items = (value ?? "").split(/\s+/).filter(Boolean);
  return items.length > 0 ? items : fallback;
}

async function main() {
  const pages = list(process.env.PAGES, []);
  if (pages.length === 0) {
    console.error('uso: make docs:shots PAGES="/componentes/page /comecar"');
    process.exit(1);
  }
  const widths = list(process.env.WIDTHS, ["390", "820", "1440"]).map(Number);
  const themes = list(process.env.THEMES, ["light", "dark"]);
  const base = (process.env.BASE || "http://localhost:16108").replace(/\/$/, "");
  const fullPage = process.env.FULL !== "0";
  const outDir = path.resolve(".cache/shots");
  mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch();
  const problems = [];
  try {
    for (const page of pages) {
      for (const theme of themes) {
        for (const width of widths) {
          const context = await browser.newContext({
            viewport: { width, height: heightOf(width) },
            colorScheme: theme === "dark" ? "dark" : "light",
          });
          const tab = await context.newPage();
          const errors = [];
          tab.on("console", (message) => {
            if (message.type() === "error") errors.push(message.text());
          });
          tab.on("pageerror", (error) => errors.push(error.message));
          const url = `${base}${page.startsWith("/") ? page : `/${page}`}`;
          const response = await tab.goto(url, { waitUntil: "load" });
          // A casca marca `data-hydrated` no `<html>` quando os botões respondem.
          await tab.waitForSelector("html[data-hydrated]", { timeout: 15_000 }).catch(() => {});
          await tab.waitForTimeout(300);
          // A função roda no navegador: o `document` é o da página.
          const overflow = await tab.evaluate(
            () =>
              globalThis.document.documentElement.scrollWidth -
              globalThis.document.documentElement.clientWidth,
          );
          const file = path.join(outDir, shotName(page, width, theme));
          await tab.screenshot({ path: file, fullPage });
          const status = response?.status() ?? 0;
          const notes = [];
          if (status >= 400) notes.push(`HTTP ${status}`);
          if (overflow > 0) notes.push(`rolagem lateral de ${overflow}px`);
          if (errors.length > 0) notes.push(`${errors.length} erro(s) no console: ${errors[0]}`);
          console.log(`${notes.length > 0 ? "✘" : "✓"} ${path.relative(process.cwd(), file)}`);
          if (notes.length > 0) problems.push(`${page} ${width} ${theme}: ${notes.join("; ")}`);
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }

  if (problems.length > 0) {
    console.log(`\n${problems.length} captura(s) com problema:`);
    for (const problem of problems) console.log(`- ${problem}`);
    process.exit(1);
  }
  console.log("\nNenhuma rolagem lateral nem erro de console.");
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
