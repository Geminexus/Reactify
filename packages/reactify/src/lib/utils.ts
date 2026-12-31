import { createCn } from "cn/config";

/**
 * `cn` do kit. A escala tipográfica por papel (`text-caption`, `text-ui`,
 * `text-label`…) vem de tokens próprios em `foundations/tokens.css`; sem esta
 * extensão o `cn` padrão lê esses nomes como cor e descarta `text-foreground` e
 * afins no merge.
 * O contorno de foco do kit (`focus-outline`, `-inset`, `-flush`, em
 * `foundations/focus.css`) disputa com o estilo do contorno: na mesma
 * variante, `outline-none` depois dele o apaga (o controle dentro de uma
 * moldura que já mostra o foco), e ele depois de `outline-none` vence.
 * O pulso do esqueleto (`motion-skeleton`, em `foundations/motion.css`) entra
 * no grupo das animações, para trocar o `animate-pulse` no merge.
 * Todo componente do kit importa daqui, nunca de `"cn"` direto.
 */
// Tipo explícito: o inferido aponta para `cn/dist/types`, que o `.d.ts`
// publicado não consegue nomear.
export const cn: ReturnType<typeof createCn> = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "caption",
            "meta",
            "body",
            "ui",
            "title",
            "heading",
            "display",
            "hero",
            "section",
            "lead",
            "label",
            "count",
            "code",
          ],
        },
      ],
      "focus-outline": [{ "focus-outline": ["", "inset", "flush"] }],
      // O pulso do kit é uma animação: depois do `animate-pulse` da cópia do
      // shadcn, ele o tira no merge (e um `animate-none` de quem usa o tira).
      animate: ["motion-skeleton"],
    },
    conflictingClassGroups: {
      "focus-outline": ["outline-style"],
      "outline-style": ["focus-outline"],
    },
  },
});
