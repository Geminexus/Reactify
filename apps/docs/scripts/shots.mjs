// Captura canônica das páginas do site, para conferir layout sem escrever
// script temporário: cada página em cada largura e tema vira um PNG em
// `.cache/shots/`, e o resumo no fim lista rolagem lateral, rolagem dupla e
// erro de console. Roda pelo `make docs:shots PAGES="…"`, com o
// `make docs:up` de pé.
//
// A página inteira sai numa imagem só: no desktop quem rola é o `main` da
// casca, então a janela cresce até caber o conteúdo dele. Os exemplos em
// iframe carregam antes da captura. Página mais alta que três telas sai
// também cortada em telas (`…-p1.png`, `…-p2.png`), legíveis uma a uma.
//
// Variáveis: PAGES (obrigatória, caminhos separados por espaço), WIDTHS
// (padrão "390 820 1440"), THEMES (padrão "light dark"), BASE (padrão
// http://localhost:16108), FULL ("0" captura só a primeira tela) e JOBS
// (capturas em paralelo, padrão 4).
import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

/** Altura da janela por largura: celular, tablet e desktop comuns. */
const heightOf = (width) => (width <= 480 ? 844 : width <= 1024 ? 1180 : 900);

/** Teto da janela crescida: página maior que isso sai cortada no fim. */
const MAX_HEIGHT = 16_000;

/** Nome do arquivo: o caminho vira slug (`/componentes/page` → `componentes-page`). */
export function shotName(page, width, theme, part) {
  const slug = page.replace(/^\/+|\/+$/g, "").replace(/[^a-z0-9]+/gi, "-") || "inicio";
  return `${slug}--${width}-${theme}${part ? `-p${part}` : ""}.png`;
}

/**
 * Os cortes de uma página de `total` px em telas de `screen` px: só quando
 * ela passa de três telas (abaixo disso, a imagem inteira se lê bem).
 */
export function tilesOf(total, screen) {
  if (total <= screen * 3) return [];
  const tiles = [];
  for (let y = 0; y < total; y += screen) tiles.push({ y, height: Math.min(screen, total - y) });
  return tiles;
}

/** O que a captura achou de errado, em texto; lista vazia é captura limpa. */
export function notesOf({ status, overflowX, doubleScroll, errors }) {
  const notes = [];
  if (status >= 400) notes.push(`HTTP ${status}`);
  if (overflowX > 0) notes.push(`rolagem lateral de ${overflowX}px`);
  if (doubleScroll > 0) {
    notes.push(
      `o documento rola ${doubleScroll}px além da janela junto com o main (rolagem dupla)`,
    );
  }
  if (errors.length > 0) notes.push(`${errors.length} erro(s) no console: ${errors[0]}`);
  return notes;
}

function list(value, fallback) {
  const items = (value ?? "").split(/\s+/).filter(Boolean);
  return items.length > 0 ? items : fallback;
}

// Medidas feitas no navegador (o `document` é o da página): rolagem lateral,
// o quanto o `main` rola por dentro e o quanto o documento passa da janela.
function measure() {
  const doc = globalThis.document.documentElement;
  const main = globalThis.document.querySelector("main");
  const mainScrolls =
    main !== null &&
    ["auto", "scroll"].includes(globalThis.getComputedStyle(main).overflowY) &&
    main.scrollHeight > main.clientHeight + 1;
  return {
    overflowX: doc.scrollWidth - doc.clientWidth,
    mainExtra: mainScrolls ? main.scrollHeight - main.clientHeight : 0,
    docExtra: doc.scrollHeight - doc.clientHeight,
  };
}

// Espera cada iframe da página (os exemplos) terminar de carregar e hidratar.
async function waitForFrames(tab) {
  for (const frame of tab.frames().slice(1)) {
    await frame.waitForLoadState("load", { timeout: 10_000 }).catch(() => {});
    await frame.waitForSelector("html[data-hydrated]", { timeout: 10_000 }).catch(() => {});
  }
}

async function capture(browser, { base, page, width, theme, fullPage, outDir }) {
  const screen = heightOf(width);
  const context = await browser.newContext({
    viewport: { width, height: screen },
    colorScheme: theme === "dark" ? "dark" : "light",
  });
  try {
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
    // As seções da página de componente chegam em pedaços depois da hidratação:
    // mede só com a rede parada.
    await tab.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await tab.waitForTimeout(200);
    const first = await tab.evaluate(measure);
    // Rolagem dupla: o `main` rola e o documento também passa da janela.
    const doubleScroll = first.mainExtra > 0 && first.docExtra > 1 ? first.docExtra : 0;
    let total = screen + first.mainExtra;
    if (fullPage && first.mainExtra > 0) {
      // A janela cresce até caber o `main`: os iframes lazy entram na tela e carregam.
      await tab.setViewportSize({ width, height: Math.min(total, MAX_HEIGHT) });
    }
    if (fullPage) {
      // No celular quem rola é o documento: rolar até o fim carrega os iframes lazy.
      await tab.evaluate(() => globalThis.scrollTo(0, globalThis.document.body.scrollHeight));
      await tab.evaluate(() => globalThis.scrollTo(0, 0));
    }
    await waitForFrames(tab);
    await tab.waitForTimeout(300);
    const last = await tab.evaluate(measure);
    total = Math.min(
      Math.max(total, await tab.evaluate(() => globalThis.document.documentElement.scrollHeight)),
      MAX_HEIGHT,
    );
    const file = path.join(outDir, shotName(page, width, theme));
    await tab.screenshot({ path: file, fullPage });
    const tiles = fullPage ? tilesOf(total, screen) : [];
    for (const [index, tile] of tiles.entries()) {
      await tab.screenshot({
        path: path.join(outDir, shotName(page, width, theme, index + 1)),
        fullPage: true,
        clip: { x: 0, y: tile.y, width, height: tile.height },
      });
    }
    const notes = notesOf({
      status: response?.status() ?? 0,
      overflowX: Math.max(first.overflowX, last.overflowX),
      doubleScroll,
      errors,
    });
    return { file, tiles: tiles.length, notes };
  } finally {
    await context.close();
  }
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
  const jobs = Math.max(1, Number(process.env.JOBS) || 4);
  const outDir = path.resolve(".cache/shots");
  mkdirSync(outDir, { recursive: true });

  // O site de pé antes de abrir o navegador: sem ele, a mensagem diz o que fazer.
  try {
    await fetch(base, { method: "HEAD" });
  } catch {
    console.error(`O site não responde em ${base}. Suba com \`make docs:up\` e rode de novo.`);
    process.exit(1);
  }

  const queue = pages.flatMap((page) =>
    themes.flatMap((theme) => widths.map((width) => ({ page, theme, width }))),
  );
  const browser = await chromium.launch();
  const problems = [];
  try {
    const worker = async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        const result = await capture(browser, { base, fullPage, outDir, ...job });
        const extra = result.tiles > 0 ? ` (+${result.tiles} telas)` : "";
        console.log(
          `${result.notes.length > 0 ? "✘" : "✓"} ${path.relative(process.cwd(), result.file)}${extra}`,
        );
        if (result.notes.length > 0) {
          problems.push(`${job.page} ${job.width} ${job.theme}: ${result.notes.join("; ")}`);
        }
      }
    };
    await Promise.all(Array.from({ length: jobs }, worker));
  } finally {
    await browser.close();
  }

  if (problems.length > 0) {
    console.log(`\n${problems.length} captura(s) com problema:`);
    for (const problem of problems) console.log(`- ${problem}`);
    process.exit(1);
  }
  console.log("\nNenhuma rolagem lateral, rolagem dupla nem erro de console.");
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
