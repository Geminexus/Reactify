---
"@geminexus/reactify": minor
---

Tema padrão na marca azul e teal: papel frio, tinta azul-marinho, o azul como única cor de ação e de foco, e a fonte Inter.

- **Quebra visual:** as cores e a fonte do tema padrão mudam. A marca padrão (`--brand`) passa a ser o azul `#087CF0`; fundo, texto, cartão, neutros, barra lateral, borda de campo e sombras passam a tons frios; `--font-sans` e `--font-display` passam a `"Inter Variable"`. Quem usa o tema padrão vê o visual novo e troca `@fontsource-variable/public-sans` por `@fontsource-variable/inter` no CSS de entrada. Quem define `--brand` mantém a própria marca (a primária, o contorno e o foco seguem derivados dela); os neutros e a fonte mudam do mesmo jeito.
- Token novo `--brand-accent` (teal `#00CBB9`, classe `brand-accent`), só para marca pequena decorativa, e `--brand-accent-foreground` (classe `text-brand-accent-foreground`) para o texto teal, que passa AA sobre fundo e cartão nos dois temas. `--brand-accent` mora no `:where(:root)`, como `--brand`, e se troca do mesmo jeito.
- A via de andamento (`state-progress*`, padrão do `Progress`) passa de azul a índigo, para não se confundir com o azul da ação.
- `kitThemeValues` traz os valores resolvidos do tema novo.
- As abas inativas (`Tabs`) usam a tinta apagada (`muted-foreground`) no lugar da tinta a 60%, que não passava AA sobre o papel frio.
