/**
 * A forma da caixa de marcar do kit, por cima do primitivo (`legacy`, que não
 * se edita): o raio do papel (`--radius-xs`) com teto de um quarto do lado,
 * para a caixa não virar círculo (e parecer um rádio) com um fator de raio
 * alto no tema; e o estado misto (`indeterminate`) com o fundo do marcado e
 * um traço no lugar do visto.
 */
export const checkboxShapeClass = [
  "rounded-[min(var(--radius-xs),25%)]",
  "data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground dark:data-indeterminate:bg-primary",
  "data-indeterminate:[&_svg]:hidden data-indeterminate:before:h-0.5 data-indeterminate:before:w-2 data-indeterminate:before:rounded-full data-indeterminate:before:bg-current",
].join(" ");
