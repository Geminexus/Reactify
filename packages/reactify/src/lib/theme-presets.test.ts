import { describe, expect, it, vi } from "vitest";

import { validateKitConfig } from "./kit-config";
import { themePreset, themePresetNames, themePresets, type ThemePresetName } from "./theme-presets";

describe("themePresets", () => {
  it("traz um tema por nome, na ordem dos nomes", () => {
    expect(themePresets.map((preset) => preset.name)).toEqual([...themePresetNames]);
  });

  it("todo tema passa a validação do createKit sem aviso nem chave descartada", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    for (const { name, config } of themePresets) {
      expect(validateKitConfig(config, `tema ${name}`), name).toEqual(config);
    }
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});

describe("themePreset", () => {
  it("devolve uma cópia dos valores, que o app sobrescreve por chave", () => {
    const forest = themePreset("forest");
    expect({ ...forest, brand: "#166534" }).toMatchObject({ brand: "#166534", radius: "md" });
    forest.font.display = "serif";
    expect(themePreset("forest").font).toEqual({});
  });

  it("nome que não existe avisa em dev e cai no tema default", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(themePreset("oceano" as ThemePresetName)).toEqual(themePreset("default"));
    expect(error).toHaveBeenCalledWith(expect.stringContaining('"oceano"'));
    error.mockRestore();
  });
});
