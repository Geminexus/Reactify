import { expect, test } from "./fixtures";

// Jornada: a densidade global no `<html>`. O jsdom não resolve a cascata, então
// aqui o navegador real confere a ordem das regras de `density.css`:
// `data-kit-density` vence o padrão do `:root`, e `data-density` (a preferência
// da pessoa) vence `data-kit-density`.
const read = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    const get = (name: string) => style.getPropertyValue(name).trim();
    return {
      field: get("--density-field-height"),
      row: get("--density-row-padding-y"),
      defaultRow: get("--density-default-row-padding-y"),
      compactRow: get("--density-compact-row-padding-y"),
      default: get("--density-default-field-height"),
      comfortable: get("--density-comfortable-field-height"),
      compact: get("--density-compact-field-height"),
    };
  });

async function prepare(page: import("@playwright/test").Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("comecar/instalacao/");
  await page.evaluate(() => {
    const html = document.documentElement;
    for (const name of html.getAttributeNames()) {
      if (name.startsWith("data-density") || name.startsWith("data-kit-density")) {
        html.removeAttribute(name);
      }
    }
  });
}

test("data-kit-density vence o padrão e data-density vence data-kit-density", async ({ page }) => {
  await prepare(page, 1440);
  const before = await read(page);
  expect(before.field).toBe(before.default);
  expect(before.compact).not.toBe(before.default);

  await page.evaluate(() => document.documentElement.setAttribute("data-kit-density", "compact"));
  const compact = await read(page);
  expect(compact.field).toBe(compact.compact);

  await page.evaluate(() => document.documentElement.setAttribute("data-density", "comfortable"));
  const preference = await read(page);
  expect(preference.field).toBe(preference.comfortable);
});

test("data-kit-density-md vale a partir do md", async ({ page }) => {
  await prepare(page, 1440);
  await page.evaluate(() => {
    const html = document.documentElement;
    html.setAttribute("data-kit-density", "default");
    html.setAttribute("data-kit-density-md", "compact");
  });
  const wide = await read(page);
  expect(wide.field).toBe(wide.compact);
  expect(wide.row).toBe(wide.compactRow);

  await page.setViewportSize({ width: 390, height: 844 });
  const narrow = await read(page);
  expect(narrow.field).toBe(narrow.default);
  // No celular, a altura do campo é igual nas duas densidades: a linha discrimina.
  expect(narrow.compactRow).not.toBe(narrow.defaultRow);
  expect(narrow.row).toBe(narrow.defaultRow);
});

// Chip e célula da DataTable sem `density` seguem o `data-density` do ancestral;
// com `density` explícito, vale a pedida. O padding computado de cada um sai da
// cascata real, comparado ao da variável por densidade (resolvida num sonda).
// Cobre o Chip (padding-top) e a célula do corpo da DataTable (padding-top).
async function paddingTops(
  page: import("@playwright/test").Page,
  selector: string,
  inherit: string,
  explicit: string,
  variable: string,
) {
  // Os exemplos do site moram em iframes: acha o quadro que traz o elemento.
  const deadline = Date.now() + 15_000;
  for (;;) {
    for (const frame of page.frames()) {
      const result = await measure(frame, selector, inherit, explicit, variable).catch(() => null);
      if (result) return result;
    }
    if (Date.now() > deadline) throw new Error(`sem elemento com ${inherit}`);
    await page.waitForTimeout(250);
  }
}

async function measure(
  frame: import("@playwright/test").Frame,
  selector: string,
  inherit: string,
  explicit: string,
  variable: string,
) {
  return frame.evaluate(
    ({ selector, inherit, explicit, variable }) => {
      const probe = document.createElement("div");
      document.body.append(probe);
      const resolve = (density: string) => {
        probe.style.paddingTop = `var(${variable.replace("{d}", density)})`;
        return getComputedStyle(probe).paddingTop;
      };
      const source = [...document.querySelectorAll<HTMLElement>(selector)].find((element) =>
        element.className.split(" ").includes(inherit),
      );
      if (!source) return null;
      const make = (density?: string) => {
        const copy = source.cloneNode(true) as HTMLElement;
        if (density) {
          copy.className = copy.className
            .split(" ")
            .map((name) => (name === inherit ? explicit.replace("{d}", density) : name))
            .join(" ");
        }
        return copy;
      };
      const mount = (parentDensity: string | undefined, copy: HTMLElement) => {
        // Célula de tabela precisa de `table > tbody > tr`; o resto vai num `div`.
        const inTable = source.parentElement!.tagName === "TR";
        const wrapper = document.createElement(inTable ? "table" : "div");
        if (parentDensity) wrapper.setAttribute("data-density", parentDensity);
        if (inTable) {
          const section = wrapper.appendChild(document.createElement("tbody"));
          section.appendChild(document.createElement("tr")).append(copy);
        } else {
          wrapper.append(copy);
        }
        const host = inTable ? source.closest("table")!.parentElement! : source.parentElement!;
        host.append(wrapper);
        return getComputedStyle(copy).paddingTop;
      };
      const result = {
        none: mount(undefined, make()),
        inherited: mount("comfortable", make()),
        explicit: mount("comfortable", make("compact")),
        comfortable: resolve("comfortable"),
        compact: resolve("compact"),
        default: resolve("default"),
      };
      probe.remove();
      return result;
    },
    { selector, inherit, explicit, variable },
  );
}

test("o chip sem density segue o data-density do ancestral; com density, a pedida", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("componentes/chip/");
  const pad = await paddingTops(
    page,
    "[data-slot=chip]",
    "[--chip-py:var(--density-chip-padding-y)]",
    "[--chip-py:var(--density-{d}-chip-padding-y)]",
    "--density-{d}-chip-padding-y",
  );
  expect(pad.none).toBe(pad.default);
  expect(pad.inherited).toBe(pad.comfortable);
  expect(pad.explicit).toBe(pad.compact);
  expect(pad.compact).not.toBe(pad.comfortable);
});

test("a célula da DataTable sem density segue o data-density do ancestral", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("componentes/data-table/");
  const pad = await paddingTops(
    page,
    "td",
    "py-(--density-cell-padding-y)",
    "py-(--density-{d}-cell-padding-y)",
    "--density-{d}-cell-padding-y",
  );
  expect(pad.none).toBe(pad.default);
  expect(pad.inherited).toBe(pad.comfortable);
  expect(pad.explicit).toBe(pad.compact);
  expect(pad.compact).not.toBe(pad.comfortable);
});

// Pagination, Alert, ButtonToggle e List sem `density` seguem a densidade do
// `<html>` (`data-kit-density`, que o `KitProvider` da raiz escreve a partir de
// `defaults.global.density`): a medida real de cada peça, sem e com o atributo,
// comparada à variável da densidade (resolvida numa sonda no mesmo quadro).
async function followHtml(
  page: import("@playwright/test").Page,
  selector: string,
  inherit: string,
  property: "height" | "paddingTop" | "fontSize",
  variable: string,
) {
  const deadline = Date.now() + 15_000;
  for (;;) {
    for (const frame of page.frames()) {
      const result = await frame
        .evaluate(
          ({ selector, inherit, property, variable }) => {
            const source = [...document.querySelectorAll<HTMLElement>(selector)].find((element) =>
              element.className.split(" ").includes(inherit),
            );
            if (!source) return null;
            const html = document.documentElement;
            const probe = document.createElement("div");
            document.body.append(probe);
            const resolve = (density: string) => {
              probe.style[property] = `var(${variable.replace("{d}", density)})`;
              return getComputedStyle(probe)[property];
            };
            const read = (density: string | null) => {
              if (density) html.setAttribute("data-kit-density", density);
              else html.removeAttribute("data-kit-density");
              return getComputedStyle(source)[property];
            };
            const result = {
              none: read(null),
              compact: read("compact"),
              comfortable: read("comfortable"),
              varDefault: resolve("default"),
              varCompact: resolve("compact"),
              varComfortable: resolve("comfortable"),
            };
            html.removeAttribute("data-kit-density");
            probe.remove();
            return result;
          },
          { selector, inherit, property, variable },
        )
        .catch(() => null);
      if (result) return result;
    }
    if (Date.now() > deadline) throw new Error(`sem elemento com ${inherit}`);
    await page.waitForTimeout(250);
  }
}

const followers = [
  {
    name: "Pagination",
    path: "componentes/pagination/",
    selector: "button",
    inherit: "sm:size-(--density-pagination-size)",
    property: "height",
    variable: "--density-{d}-pagination-size",
  },
  {
    name: "Alert",
    path: "componentes/alert/",
    selector: "[role=status], [role=alert]",
    inherit: "py-(--density-alert-padding-y)",
    property: "paddingTop",
    variable: "--density-{d}-alert-padding-y",
  },
  {
    name: "ButtonToggle",
    path: "componentes/button-toggle/",
    selector: "[data-slot=button-toggle-item]",
    inherit: "text-(length:--density-control-font-size)",
    property: "fontSize",
    variable: "--density-{d}-control-font-size",
  },
  {
    name: "List",
    path: "componentes/list/",
    // Só a `List` em linhas (a grade e o `ListItem` solto ficam no `default`).
    selector: "[class*=density-list-row-padding-y] [data-slot=list-item]",
    inherit: "py-(--density-row-padding-y)",
    property: "paddingTop",
    variable: "--density-{d}-row-padding-y",
  },
] as const;

for (const piece of followers) {
  test(`${piece.name} sem density segue o data-kit-density do html`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(piece.path);
    const size = await followHtml(
      page,
      piece.selector,
      piece.inherit,
      piece.property,
      piece.variable,
    );
    // A medida da caixa arredonda a fração do pixel: compara em px, com folga.
    const px = (value: string) => Math.round(parseFloat(value) * 10) / 10;
    // Sem atributo, o padrão de hoje: a `List` em linhas fica no `comfortable`.
    const none = piece.name === "List" ? size.varComfortable : size.varDefault;
    expect(px(size.none)).toBeCloseTo(px(none), 0);
    expect(px(size.compact)).toBeCloseTo(px(size.varCompact), 0);
    expect(px(size.comfortable)).toBeCloseTo(px(size.varComfortable), 0);
    expect(px(size.varCompact)).not.toBe(px(size.varComfortable));
  });
}
