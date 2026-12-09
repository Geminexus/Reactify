// As calhas laterais da página definem `--page-gutter` e leem a própria
// variável: quem fica dentro (a sangria da fileira deslizante) usa o mesmo
// valor. Fora delas a variável não existe: quem a lê usa `var(--page-gutter, 0px)`.
export const gutterClass =
  "[--page-gutter:calc(var(--spacing)*4)] md:[--page-gutter:calc(var(--spacing)*8)] px-(--page-gutter)";
