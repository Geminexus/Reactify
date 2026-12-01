import { createCn } from "cn/config";

/**
 * `cn` do kit. A escala tipográfica por papel (`text-caption`, `text-ui`…) vem
 * de tokens próprios em `foundations/tokens.css`; sem esta extensão o `cn`
 * padrão lê esses nomes como cor e descarta `text-foreground` e afins no merge.
 * Todo componente do kit importa daqui, nunca de `"cn"` direto.
 */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["caption", "meta", "body", "ui", "title", "heading", "display"] }],
    },
  },
});
