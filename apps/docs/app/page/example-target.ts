import type { ExampleRef } from "../doc/define";

/** A largura de uma moldura de exemplo: celular (390), tablet (820) ou a da página. */
export type ExampleWidth = "mobile" | "tablet" | "desktop";

type Theme = "light" | "dark";
type Layout = NonNullable<ExampleRef["layout"]>;

/** Altura de app da moldura de casca (`layout: "app"`): o teto do quadro. */
export const APP_HEIGHT = 640;

/** Altura mínima do `iframe`: um menu de alguns itens ou uma confirmação cabem inteiros. */
export const FRAME_MIN_HEIGHT = 420;

/**
 * A altura do quadro de app (`ExampleRef.height`): `fill` é a tela cheia
 * (`APP_HEIGHT`), para a casca e a tela que rola por dentro; `content` vai
 * até o conteúdo, com o teto de `APP_HEIGHT`, e rola o que passar.
 */
export type AppHeight = "fill" | "content";

/**
 * A altura do `iframe` do exemplo. No `app` com `fill` (o padrão), sempre
 * `APP_HEIGHT`. No `app` com `content`, abre em `APP_HEIGHT` (a do HTML
 * pré-renderizado) e segue a altura que a rota mede, entre o piso e o teto.
 * Nos outros layouts, a altura fixa dada ou a medida, com o piso. O piso
 * deixa caber o que o exemplo abre por cima (menu, confirmação, diálogo), que
 * não passa do quadro.
 *
 * @example
 * exampleFrameHeight({ layout: "app", appHeight: "content", measured: 520 }); // 520
 */
export function exampleFrameHeight({
  layout,
  appHeight = "fill",
  measured,
  height,
}: {
  layout: Layout;
  appHeight?: AppHeight;
  measured?: number;
  height?: number;
}): number {
  if (layout === "app") {
    if (appHeight === "fill" || measured === undefined) return APP_HEIGHT;
    return Math.min(Math.max(measured, FRAME_MIN_HEIGHT), APP_HEIGHT);
  }
  return height ?? Math.max(measured ?? 0, FRAME_MIN_HEIGHT);
}

/**
 * Onde a moldura desenha o exemplo: na própria página (`page`) ou no
 * `iframe` de `/_exemplo/<id>` (`frame`).
 *
 * A casca (`layout: "app"`) vai sempre para o `iframe`: lá o `h1` da `Page`,
 * o `main` e o link de pular do exemplo não se somam aos do site, e os
 * breakpoints seguem a largura do quadro, não a da janela. Os outros layouts
 * desenham na página só em Desktop e no tema do site; noutra largura ou noutro
 * tema, o `iframe` dá as media queries e o tema também aos portais.
 *
 * @example
 * exampleTarget({ layout: "app", width: "desktop", theme: "light", site: "light" }); // "frame"
 */
export function exampleTarget({
  layout,
  width,
  theme,
  site,
}: {
  layout: Layout;
  width: ExampleWidth;
  theme: Theme;
  site: Theme;
}): "page" | "frame" {
  if (layout === "app") return "frame";
  return width === "desktop" && theme === site ? "page" : "frame";
}
