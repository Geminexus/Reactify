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
export function notesOf({ status, overflowX, doubleScroll, errors, clips = [], collapses = [] }) {
  const notes = [];
  if (status >= 400) notes.push(`HTTP ${status}`);
  if (overflowX > 0) notes.push(`rolagem lateral de ${overflowX}px`);
  if (doubleScroll > 0) {
    notes.push(
      `o documento rola ${doubleScroll}px além da janela junto com o main (rolagem dupla)`,
    );
  }
  if (clips.length > 0) {
    notes.push(
      `${clips.length} corte(s): ${clips.slice(0, 3).join("; ")}${clips.length > 3 ? "…" : ""}`,
    );
  }
  if (collapses.length > 0) {
    notes.push(
      `${collapses.length} contêiner(es) sem largura: ${collapses.slice(0, 3).join("; ")}${collapses.length > 3 ? "…" : ""}`,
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

// Conteúdo cortado em silêncio: elemento com `overflow` escondido cujo conteúdo
// passa da largura dele (o botão cortado num grupo, o texto com `truncate`).
// Fica de fora o que mostra o texto inteiro no foco (o `TruncatedText` do kit)
// e o que é só para leitor de tela (o `sr-only`, de 1px). Roda no navegador.
function clipped() {
  const found = [];
  for (const element of globalThis.document.querySelectorAll("body *")) {
    if (element.clientWidth <= 2 || element.scrollWidth <= element.clientWidth + 1) continue;
    const style = globalThis.getComputedStyle(element);
    if (!["hidden", "clip"].includes(style.overflowX)) continue;
    if (element.closest("[data-slot=truncated-text]")) continue;
    if (element.getClientRects().length === 0) continue;
    // Escondido até o foco (o link de pular, o `sr-only`): o recorte o some inteiro.
    if (style.clip.startsWith("rect(0") || style.clipPath.startsWith("inset(50%")) continue;
    // Campo de texto rola por dentro: o texto longo não está perdido.
    if (["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName)) continue;
    const text = (element.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
    const name = element.getAttribute("data-slot") ?? element.tagName.toLowerCase();
    found.push(`${name} "${text}" (${element.scrollWidth - element.clientWidth}px)`);
  }
  return found;
}

// Contêiner de largura (`@container`) encolhido a quase nada com conteúdo
// dentro: num pai que se ajusta ao conteúdo, ele não tem largura própria e o
// texto vira uma coluna de uma letra, sem corte nem rolagem que o `clipped`
// acuse. O filtro barato (largura e texto) vem antes do estilo computado.
function collapsed() {
  const found = [];
  for (const element of globalThis.document.querySelectorAll("body *")) {
    if (element.getBoundingClientRect().width >= 16) continue;
    const text = (element.textContent ?? "").trim().replace(/\s+/g, " ");
    if (text === "" || element.getClientRects().length === 0) continue;
    const style = globalThis.getComputedStyle(element);
    if (!["inline-size", "size"].includes(style.containerType)) continue;
    // Escondido até o foco (o `sr-only`): o recorte o some inteiro.
    if (style.clip.startsWith("rect(0") || style.clipPath.startsWith("inset(50%")) continue;
    const name = element.getAttribute("data-slot") ?? element.tagName.toLowerCase();
    found.push(
      `${name} "${text.slice(0, 40)}" (${Math.round(element.getBoundingClientRect().width)}px)`,
    );
  }
  return found;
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
    // O corte e o contêiner sem largura se procuram na página e dentro de cada
    // exemplo em iframe.
    const clips = [];
    const collapses = [];
    for (const frame of tab.frames()) {
      const found = await frame.evaluate(clipped).catch(() => []);
      const where = frame === tab.mainFrame() ? "" : `[${new URL(frame.url()).pathname}] `;
      clips.push(...found.map((item) => `${where}${item}`));
      const narrow = await frame.evaluate(collapsed).catch(() => []);
      collapses.push(...narrow.map((item) => `${where}${item}`));
    }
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
      clips,
      collapses,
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
  console.log("\nNenhuma rolagem lateral, rolagem dupla, corte nem erro de console.");
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
