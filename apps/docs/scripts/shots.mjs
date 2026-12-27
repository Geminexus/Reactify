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
// Antes de abrir o navegador, espera o site responder estável (duas respostas
// 200 seguidas, sem 5xx) por até WAIT segundos. Depois de capturar, reprova a
// página vazia, a miniatura do catálogo que estoura o quadro e o conteúdo
// escondido numa área que rola na horizontal sem sinal visível.
//
// Variáveis: PAGES (obrigatória, caminhos separados por espaço), WIDTHS
// (padrão "390 820 1440"), THEMES (padrão "light dark"), BASE (padrão
// http://localhost:16108), FULL ("0" captura só a primeira tela), JOBS
// (capturas em paralelo, padrão 4), WAIT (segundos de espera pelo site,
// padrão 90) e STATIC_DIR (serve esta pasta de build estático, num servidor
// próprio, em vez de usar o BASE: o `make docs:shots STATIC=1`).
import { createReadStream, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { chromium } from "@playwright/test";

/** Altura da janela por largura: celular, tablet e desktop comuns. */
const heightOf = (width) => (width <= 480 ? 844 : width <= 1024 ? 1180 : 900);

/** Teto da janela crescida: página maior que isso sai cortada no fim. */
const MAX_HEIGHT = 16_000;

/** Nome do arquivo: o caminho vira slug (`/componentes/page` → `componentes-page`). */
export function shotName(page, width, theme, part, size) {
  const slug = page.replace(/^\/+|\/+$/g, "").replace(/[^a-z0-9]+/gi, "-") || "inicio";
  return `${slug}--${width}-${theme}${size ? `-${size}` : ""}${part ? `-p${part}` : ""}.png`;
}

/**
 * As telas (`-pN`) de uma captura anterior da mesma página, largura e tema,
 * entre os arquivos de `files`. Saem antes da nova captura: a página que
 * encolheu deixaria as telas do fim de uma versão antiga na pasta, e quem a lê
 * tomaria a imagem velha por defeito atual.
 */
export function staleTilesOf(files, page, width, theme, size) {
  const prefix = shotName(page, width, theme, undefined, size).replace(/\.png$/, "-p");
  return files.filter(
    (file) => file.startsWith(prefix) && /^\d+\.png$/.test(file.slice(prefix.length)),
  );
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
export function notesOf({
  status,
  overflowX,
  doubleScroll,
  errors,
  clips = [],
  collapses = [],
  empty,
  thumbnails = [],
  hiddenScrolls = [],
}) {
  const notes = [];
  if (status >= 400) notes.push(`HTTP ${status}`);
  if (empty) notes.push(`página vazia: ${empty}`);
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
  if (thumbnails.length > 0) {
    notes.push(
      `${thumbnails.length} miniatura(s) estouram o quadro: ${thumbnails.slice(0, 3).join("; ")}${thumbnails.length > 3 ? "…" : ""}`,
    );
  }
  if (hiddenScrolls.length > 0) {
    notes.push(
      `${hiddenScrolls.length} rolagem(ns) lateral(is) sem sinal (conteúdo escondido sem esmaecimento, barra nem botão): ${hiddenScrolls.slice(0, 3).join("; ")}${hiddenScrolls.length > 3 ? "…" : ""}`,
    );
  }
  if (errors.length > 0) notes.push(`${errors.length} erro(s) no console: ${errors[0]}`);
  return notes;
}

/**
 * Se a página saiu vazia, o motivo; `undefined` se tem conteúdo. A página do
 * site precisa de texto e altura mínimos no `main`; o exemplo isolado
 * (`/_exemplo/…`, `/_uso/…`), de ao menos um elemento visível com tamanho.
 */
export function emptyReason(page, { text, height, visible }) {
  if (/^\/?_(exemplo|uso)\//.test(page)) {
    return visible > 0 ? undefined : "o exemplo não desenhou nenhum elemento visível";
  }
  if (text < MIN_TEXT || height < MIN_HEIGHT) {
    return `${text} caractere(s) de texto e ${height}px de altura no conteúdo (mínimo ${MIN_TEXT} e ${MIN_HEIGHT}px)`;
  }
  return undefined;
}

/** Texto e altura mínimos do conteúdo de uma página do site (a 404 tem mais). */
const MIN_TEXT = 80;
const MIN_HEIGHT = 200;

/**
 * Se a sequência de respostas do site já está estável: as `needed` últimas
 * são 200. Um 5xx (o 504 do dev ainda compilando) zera a contagem.
 */
export function isStable(statuses, needed = 2) {
  if (statuses.length < needed) return false;
  return statuses.slice(-needed).every((status) => status === 200);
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
    // A faixa em laço (`Marquee`) esconde de propósito o que ainda vai passar.
    if (element.closest("[data-slot=marquee]")) continue;
    // A barra sem valor conhecido desliza por dentro da trilha: o recorte é o desenho.
    if (element.matches("[data-slot=progress-track]") && element.closest("[data-indeterminate]")) {
      continue;
    }
    // Invisível (a cópia em negrito que só reserva largura): não há texto à vista.
    if (style.visibility === "hidden") continue;
    // O quadro da miniatura tem teste próprio (`overflowingThumbnails`).
    if (element.getAttribute("data-slot") === "thumbnail-frame") continue;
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

// O conteúdo da página, para o teste de página vazia: texto e altura do
// `main` (ou do `body`, sem ele) e quantos elementos visíveis com tamanho há.
function contentOf() {
  const root = globalThis.document.querySelector("main") ?? globalThis.document.body;
  const text = (root?.innerText ?? "").replace(/\s+/g, " ").trim().length;
  const height = Math.round(root?.scrollHeight ?? 0);
  let visible = 0;
  for (const element of globalThis.document.body?.querySelectorAll("*") ?? []) {
    if (["SCRIPT", "STYLE", "LINK", "META", "TEMPLATE"].includes(element.tagName)) continue;
    const rect = element.getBoundingClientRect();
    if (rect.width >= 4 && rect.height >= 4) visible += 1;
    if (visible > 0) break;
  }
  return { text, height, visible };
}

// A miniatura do catálogo que passa do quadro: a peça já reduzida (o
// retângulo com a escala) maior que o quadro em alguma direção.
function overflowingThumbnails() {
  const found = [];
  for (const frame of globalThis.document.querySelectorAll("[data-slot=thumbnail-frame]")) {
    const piece = frame.querySelector("[data-slot=thumbnail-piece]");
    if (!piece || frame.getClientRects().length === 0) continue;
    const box = frame.getBoundingClientRect();
    const rect = piece.getBoundingClientRect();
    const over = Math.max(
      box.left - rect.left,
      rect.right - box.right,
      box.top - rect.top,
      rect.bottom - box.bottom,
    );
    if (over <= 1) continue;
    const card = frame.closest("a") ?? frame.parentElement;
    const name = (card?.querySelector("code")?.textContent ?? "?").trim();
    found.push(`${name} (${Math.round(over)}px)`);
  }
  return found;
}

// Área que rola na horizontal com conteúdo escondido e nenhum sinal de que há
// mais: sem barra de rolagem (`scrollbar-width: none`), sem esmaecimento
// (`mask-image` nela ou num ancestral próximo: uma máscara qualquer, ou o
// `scroll-fade-*` com um dos `--scroll-fade-s`, `-e`, `-t` ou `-b` maior que
// 0) e sem marca de ponta (`data-scroll-start`/`-end` numa cadeia sem
// máscara, o que liga os botões). O `scroll-fade` com as pontas em 0px não
// sinaliza nada, mesmo com o atributo na raiz.
// Quem sinaliza (Tabs, ButtonToggle, Stepper compact, a tabela com barra)
// passa. Roda dentro da página (`frame.evaluate`): fica autocontida.
export function hiddenScrolls() {
  const found = [];
  const masked = (element) => {
    let sawMask = false;
    let marked = false;
    for (let node = element, depth = 0; node && depth < 4; node = node.parentElement, depth++) {
      const style = globalThis.getComputedStyle(node);
      const mask = style.maskImage || style.webkitMaskImage || "none";
      if (mask !== "none") {
        // Máscara que não é o esmaecimento das pontas (`scroll-fade-*` do
        // shadcn, reconhecido pela classe): não dá para medir, vale como
        // sinal. As variáveis são registradas (`@property`, 0px de início)
        // e existem em todo elemento, então não servem para reconhecê-lo.
        const classes = Array.from(node.classList ?? []);
        if (!classes.some((name) => name.startsWith("scroll-fade"))) return true;
        // No `scroll-fade`, o valor computado já vem em px, com a animação
        // ligada à rolagem aplicada: uma ponta acima de 0 é o sinal.
        const names = ["--scroll-fade-s", "--scroll-fade-e", "--scroll-fade-t", "--scroll-fade-b"];
        const values = names.map((name) => Number.parseFloat(style.getPropertyValue(name)) || 0);
        if (values.some((value) => value > 0)) return true;
        sawMask = true;
        continue;
      }
      if (node.hasAttribute("data-scroll-start") || node.hasAttribute("data-scroll-end")) {
        marked = true;
      }
    }
    // Com máscara na cadeia, só o esmaecimento medido vale: a marca de ponta
    // sozinha não prova que a máscara aparece.
    return marked && !sawMask;
  };
  for (const element of globalThis.document.querySelectorAll("body *")) {
    if (element.clientWidth <= 2 || element.scrollWidth <= element.clientWidth + 1) continue;
    const style = globalThis.getComputedStyle(element);
    if (!["auto", "scroll"].includes(style.overflowX)) continue;
    if (element.getClientRects().length === 0) continue;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName)) continue;
    // A casca que rola a página inteira não é área escondida.
    if (element === globalThis.document.scrollingElement) continue;
    if (style.scrollbarWidth !== "none") continue;
    if (masked(element)) continue;
    const text = (element.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
    const name = element.getAttribute("data-slot") ?? element.tagName.toLowerCase();
    found.push(`${name} "${text}" (${element.scrollWidth - element.clientWidth}px)`);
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

// O degrau de tamanho da captura (`KIT_SIZE`), já validado no `main`.
const kitSize = process.env.KIT_SIZE || undefined;

async function capture(browser, { base, page, width, theme, fullPage, outDir }) {
  const screen = heightOf(width);
  const context = await browser.newContext({
    viewport: { width, height: screen },
    colorScheme: theme === "dark" ? "dark" : "light",
  });
  // Tamanho da interface gravado antes da página abrir (KIT_SIZE=x-large).
  if (process.env.KIT_SIZE) {
    await context.addInitScript((size) => {
      try {
        localStorage.setItem("kit-size", size);
      } catch {
        // Storage bloqueado: a captura segue no tamanho padrão.
      }
    }, process.env.KIT_SIZE);
  }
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
    const scrolls = [];
    for (const frame of tab.frames()) {
      const found = await frame.evaluate(clipped).catch(() => []);
      const where = frame === tab.mainFrame() ? "" : `[${new URL(frame.url()).pathname}] `;
      clips.push(...found.map((item) => `${where}${item}`));
      const narrow = await frame.evaluate(collapsed).catch(() => []);
      collapses.push(...narrow.map((item) => `${where}${item}`));
      const hidden = await frame.evaluate(hiddenScrolls).catch(() => []);
      scrolls.push(...hidden.map((item) => `${where}${item}`));
    }
    const thumbnails = await tab.evaluate(overflowingThumbnails);
    const empty = emptyReason(page, await tab.evaluate(contentOf));
    total = Math.min(
      Math.max(total, await tab.evaluate(() => globalThis.document.documentElement.scrollHeight)),
      MAX_HEIGHT,
    );
    const file = path.join(outDir, shotName(page, width, theme, undefined, kitSize));
    for (const stale of staleTilesOf(readdirSync(outDir), page, width, theme, kitSize)) {
      rmSync(path.join(outDir, stale), { force: true });
    }
    await tab.screenshot({ path: file, fullPage });
    const tiles = fullPage ? tilesOf(total, screen) : [];
    for (const [index, tile] of tiles.entries()) {
      await tab.screenshot({
        path: path.join(outDir, shotName(page, width, theme, index + 1, kitSize)),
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
      empty,
      thumbnails,
      hiddenScrolls: scrolls,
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
  if (kitSize && !["small", "default", "large", "x-large"].includes(kitSize)) {
    console.error(`KIT_SIZE inválido: "${kitSize}". Use small, default, large ou x-large.`);
    process.exit(1);
  }
  const widths = list(process.env.WIDTHS, ["390", "820", "1440"]).map(Number);
  const themes = list(process.env.THEMES, ["light", "dark"]);
  let base = (process.env.BASE || "http://localhost:16108").replace(/\/$/, "");
  const fullPage = process.env.FULL !== "0";
  const jobs = Math.max(1, Number(process.env.JOBS) || 4);
  const outDir = path.resolve(".cache/shots");
  mkdirSync(outDir, { recursive: true });

  const server = process.env.STATIC_DIR ? await serveStatic(process.env.STATIC_DIR) : undefined;
  if (server) base = server.base;

  // O site de pé e estável antes de abrir o navegador: o dev sob carga
  // responde 504 (ou uma página em branco) enquanto compila, e a captura
  // sairia vazia. Sem resposta no prazo, a mensagem diz o que fazer.
  const wait = Math.max(1, Number(process.env.WAIT) || 90);
  const probe = `${base}${pages[0].startsWith("/") ? pages[0] : `/${pages[0]}`}`;
  const statuses = [];
  const deadline = Date.now() + wait * 1000;
  while (!isStable(statuses)) {
    if (Date.now() > deadline) {
      const last = statuses.at(-1);
      console.error(
        last === undefined
          ? `O site não responde em ${base} depois de ${wait}s. Suba com \`make docs:up\` e rode de novo.`
          : `O site em ${base} não estabilizou em ${wait}s (últimas respostas: ${statuses.slice(-4).join(", ")}). Veja o log do \`make docs:up\`; com a máquina carregada, tente WAIT=180.`,
      );
      process.exit(1);
    }
    const status = await fetch(probe, { signal: AbortSignal.timeout(30_000) })
      .then((response) => response.status)
      .catch(() => undefined);
    if (status === undefined) statuses.length = 0;
    else statuses.push(status);
    if (!isStable(statuses)) await new Promise((resolve) => setTimeout(resolve, 1000));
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
    server?.close();
  }

  if (problems.length > 0) {
    console.log(`\n${problems.length} captura(s) com problema:`);
    for (const problem of problems) console.log(`- ${problem}`);
    // O dev reotimizou as dependências no meio da captura (logo depois de
    // subir ou de mudar o config): a página não hidrata, e o resto da lista
    // é efeito disso.
    if (problems.some((problem) => problem.includes("Outdated Optimize Dep"))) {
      console.log(
        "\nO site de dev reotimizou as dependências durante a captura (504 Outdated Optimize Dep): rode de novo, ou capture sobre o build com STATIC=1.",
      );
    }
    process.exit(1);
  }
  console.log(
    "\nNenhuma página vazia, rolagem lateral, rolagem dupla, corte, rolagem sem sinal, miniatura estourada nem erro de console.",
  );
}

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".data": "text/x-script",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

/**
 * O arquivo do build estático para um caminho da URL: o próprio arquivo ou o
 * `index.html` da pasta da rota (a pré-renderização grava assim).
 */
export function staticFileOf(dir, pathname) {
  const clean = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, "");
  const full = path.join(dir, clean);
  if (!full.startsWith(path.resolve(dir))) return undefined;
  if (existsSync(full) && statSync(full).isFile()) return full;
  const index = path.join(full, "index.html");
  return existsSync(index) ? index : undefined;
}

// Serve a pasta do build estático (o `client` do `docs:build`) numa porta
// livre, só para as capturas: sem `vite preview` nem porta fixa que brigue
// com o site de dev.
function serveStatic(dir) {
  const root = path.resolve(dir);
  if (!existsSync(path.join(root, "index.html"))) {
    console.error(
      `STATIC_DIR=${dir}: sem index.html; gere o build antes (make docs:shots STATIC=1).`,
    );
    process.exit(1);
  }
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    const file = staticFileOf(root, pathname);
    const notFound = path.join(root, "404.html");
    const target = file ?? (existsSync(notFound) ? notFound : undefined);
    if (!target) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(file ? 200 : 404, {
      "content-type": contentTypes[path.extname(target)] ?? "application/octet-stream",
    });
    createReadStream(target).pipe(response);
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      console.log(`build estático de ${dir} em http://127.0.0.1:${port}`);
      resolve({ base: `http://127.0.0.1:${port}`, close: () => server.close() });
    });
  });
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
