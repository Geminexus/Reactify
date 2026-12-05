import {
  densityClass,
  kitTones,
  surfaceProps,
  type KitColor,
  type KitDensity,
  type KitVariant,
} from "@geminexus/reactify/foundations/vocabulary";
import { cn } from "@geminexus/reactify/helpers";

const VARIANTS: ReadonlyArray<KitVariant> = ["flat", "tonal", "outlined", "text", "plain"];
const DENSITIES: ReadonlyArray<KitDensity> = ["compact", "default", "comfortable"];
const FREE_COLORS: ReadonlyArray<KitColor> = ["#2f6f5e", "oklch(0.5 0.2 300)"];

/** Uma amostra de superfície: a largura do contorno vem daqui, a cor do vocabulário. */
function Sample({ variant, color }: { variant: KitVariant; color: KitColor }) {
  const surface = surfaceProps(variant, color);
  return (
    <span
      style={surface.style}
      className={cn(
        "inline-flex items-center justify-center rounded-md border border-transparent text-ui",
        "h-9 px-4",
        surface.className,
      )}
    >
      {variant}
    </span>
  );
}

/** Grade de cada cor (tom do kit ou cor livre) em cada variante, no tema ativo. */
export function SurfaceGrid({ colors }: { colors: "tones" | "free" }) {
  const rows: ReadonlyArray<KitColor> = colors === "tones" ? kitTones : FREE_COLORS;
  return (
    <div className="sb-unstyled overflow-x-auto">
      {/* A tabela segue o estilo das tabelas de docs (`src/storybook/docs.css`). */}
      <table>
        <thead>
          <tr>
            <th>color</th>
            {VARIANTS.map((variant) => (
              <th key={variant}>{variant}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((color) => (
            <tr key={color}>
              <td>
                <code>{color}</code>
              </td>
              {VARIANTS.map((variant) => (
                <td key={variant}>
                  <Sample variant={variant} color={color} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** As três densidades lado a lado, em cada escala. */
export function DensityScales() {
  return (
    <div className="sb-unstyled flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        {DENSITIES.map((density) => (
          <span
            key={density}
            className={cn(
              "inline-flex items-center rounded-sm border border-input px-2.5 text-body",
              densityClass(density, "field"),
            )}
          >
            field · {density}
          </span>
        ))}
      </div>
      <div className="flex flex-col rounded-xl border border-border">
        {DENSITIES.map((density) => (
          <div
            key={density}
            className={cn(
              "border-b border-border px-3 text-body last:border-b-0",
              densityClass(density, "row"),
            )}
          >
            row · {density}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-start gap-3">
        {DENSITIES.map((density) => (
          <div
            key={density}
            className={cn(
              "rounded-xl border border-border bg-card text-body",
              densityClass(density, "block"),
            )}
          >
            block · {density}
          </div>
        ))}
      </div>
    </div>
  );
}
