import type { ExampleRef } from "../doc/define";
import type { ExampleWidth } from "../i18n/pt-BR";

type Theme = "light" | "dark";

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
  layout: NonNullable<ExampleRef["layout"]>;
  width: ExampleWidth;
  theme: Theme;
  site: Theme;
}): "page" | "frame" {
  if (layout === "app") return "frame";
  return width === "desktop" && theme === site ? "page" : "frame";
}
