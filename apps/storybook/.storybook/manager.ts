import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

import {
  FONT_BASE,
  FONT_CODE,
  THEME_HEX,
} from "../../../packages/reactify/src/storybook/theme-colors";

// Tema do painel do Storybook com a marca e a fonte do kit.
const light = THEME_HEX.light;
const theme = create({
  base: "light",
  brandTitle: "UI Kit",
  colorPrimary: light.brand,
  colorSecondary: light.primary,
  appBg: light.sidebar,
  appContentBg: light.background,
  appBorderColor: light.border,
  textColor: light.foreground,
  barBg: light.background,
  barTextColor: light.mutedForeground,
  barSelectedColor: light.primary,
  fontBase: FONT_BASE,
  fontCode: FONT_CODE,
});

addons.setConfig({ theme });
