import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  CustomThemeExample,
  NestedScopeExample,
  ScopeExample,
  ThemeSwitcher,
} from "./theme-blocks";

// Os exemplos da página Fundamentos/Tema (`tema.mdx`). São stories, e não
// blocos soltos no MDX, para passar pelo decorator do `KitProvider`: o
// `useTheme` pede o provider.
const meta = {
  title: "Fundamentos/Tema",
  tags: ["!autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Troca: Story = { render: () => <ThemeSwitcher /> };

export const Subarvore: Story = { name: "Subárvore", render: () => <ScopeExample /> };

export const Aninhado: Story = { render: () => <NestedScopeExample /> };

export const TemaProprio: Story = { name: "Tema próprio", render: () => <CustomThemeExample /> };
