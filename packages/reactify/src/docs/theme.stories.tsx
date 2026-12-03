import {
  CustomThemeExample,
  NestedScopeExample,
  ScopeExample,
  ThemeSwitcher,
} from "./theme-blocks";
import preview from "../../../../apps/docs/.storybook/preview";

// Os exemplos da página Fundamentos/Tema (`tema.mdx`). São stories, e não
// blocos soltos no MDX, para passar pelo decorator do `KitProvider`: o
// `useTheme` pede o provider. Cada uma leva `docs-only` (fora da lateral: a
// página mostra os quadros) e `!manifest` (não é peça do kit; a página
// continua no manifesto de docs).
const meta = preview.meta({
  title: "Fundamentos/Tema",
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
});

const docsOnly = ["docs-only", "!manifest"];

export const Troca = meta.story({ tags: docsOnly, render: () => <ThemeSwitcher /> });

export const Subarvore = meta.story({
  name: "Subárvore",
  tags: docsOnly,
  render: () => <ScopeExample />,
});

export const Aninhado = meta.story({ tags: docsOnly, render: () => <NestedScopeExample /> });

export const TemaProprio = meta.story({
  name: "Tema próprio",
  tags: docsOnly,
  render: () => <CustomThemeExample />,
});
