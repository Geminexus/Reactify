import type { CSSProperties } from "react";
import { expect } from "storybook/test";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { ThemeScope } from "@geminexus/reactify/lib/theme";
import {
  CustomThemeExample,
  NestedScopeExample,
  ScopeExample,
  ThemeSwitcher,
} from "./theme-blocks";
import preview from "../../.storybook/preview";

// Os exemplos de tema. São stories para passar pelo decorator do
// `KitProvider`: o `useTheme` pede o provider. Levam `!manifest` (não são peça
// do kit).
const meta = preview.meta({
  title: "Fundamentos/Tema",
  tags: ["!manifest"],
  parameters: { layout: "padded" },
});

export const Troca = meta.story({ render: () => <ThemeSwitcher /> });

export const Subarvore = meta.story({
  name: "Subárvore",
  render: () => <ScopeExample />,
});

export const Aninhado = meta.story({ render: () => <NestedScopeExample /> });

export const TemaProprio = meta.story({
  name: "Tema próprio",
  render: () => <CustomThemeExample />,
});

export const MarcaPropria = meta.story({
  name: "Marca própria",
  parameters: {
    docs: {
      description: {
        story:
          "A marca do app (`--brand`, aqui no wrapper) vale no tema claro e no escuro: o `ThemeScope` dentro dele segue o azul do app, não volta ao vermelho do kit. O terceiro botão, fora do wrapper, mostra a marca padrão.",
      },
    },
  },
  render: () => (
    <div className="not-prose flex flex-col gap-4">
      <div
        className="light bg-background text-foreground flex flex-col gap-3 rounded-lg border p-4"
        style={{ "--brand": "#1d4ed8" } as CSSProperties}
      >
        <Button variant="flat" color="primary">
          Marca do app
        </Button>
        <ThemeScope theme="dark" className="flex flex-col gap-3 rounded-lg border p-4">
          <Button variant="flat" color="primary">
            Marca no escopo escuro
          </Button>
        </ThemeScope>
      </div>
      <Button variant="flat" color="primary" className="self-start">
        Marca padrão do kit
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const background = (name: string) =>
      getComputedStyle(canvas.getByRole("button", { name })).backgroundColor;
    const app = background("Marca do app");
    const scope = background("Marca no escopo escuro");
    const standard = background("Marca padrão do kit");
    // O escopo escuro herda a marca do app (a primária é a mesma nos dois temas)
    // e nenhum dos dois cai no vermelho padrão.
    expect(scope).toBe(app);
    expect(app).not.toBe(standard);
  },
});
