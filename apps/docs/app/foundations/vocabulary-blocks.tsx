import { Button, Card, ChipGroup, Chip, CodeBlock } from "@geminexus/reactify";
import {
  densityClass,
  kitTones,
  surfaceProps,
  type KitColor,
  type KitDensity,
  type KitRounded,
  type KitTone,
  type KitVariant,
} from "@geminexus/reactify/foundations/vocabulary";
import { cn } from "@geminexus/reactify/helpers";
import { ReceiptTextIcon } from "lucide-react";
import { useState } from "react";

import { useSiteLocale } from "../i18n";

// Os blocos vivos da página de Vocabulário (`content/<idioma>/conceitos/vocabulario.mdx`):
// o quadro de props, a grade de tons e as escalas de densidade. Os rótulos
// fixos vêm do dicionário do site.

const VARIANTS: readonly KitVariant[] = ["flat", "tonal", "outlined", "text", "plain"];
const DENSITIES: readonly KitDensity[] = ["compact", "default", "comfortable"];
const ROUNDED: readonly KitRounded[] = ["none", "sm", "md", "xl", "full"];
const FREE_COLORS: readonly KitColor[] = ["#2f6f5e", "oklch(0.5 0.2 300)"];

const choices = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

/** Um grupo de escolha do quadro: um valor sempre marcado. */
function Picker<T extends string>({
  label,
  values,
  value,
  onChange,
}: {
  label: string;
  values: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span aria-hidden className="text-meta font-medium text-muted-foreground">
        {label}
      </span>
      <ChipGroup
        label={label}
        items={choices(values)}
        value={[value]}
        onValueChange={(next) => {
          if (next[0]) onChange(next[0] as T);
        }}
        mandatory
        density="compact"
      />
    </div>
  );
}

/**
 * O quadro do vocabulário: escolha variante, cor, densidade e
 * arredondamento, e veja o Button, o Chip (um filtro, que marca no clique) e
 * o Card com as mesmas props. O Button não tem densidade (a altura vem do
 * `size`) e o Chip não tem `rounded`: cada peça usa o que lhe cabe.
 */
export function VocabularyBoard() {
  const { messages } = useSiteLocale();
  const text = messages.foundations.vocabulary;
  const [variant, setVariant] = useState<KitVariant>("tonal");
  const [color, setColor] = useState<KitTone>("primary");
  const [density, setDensity] = useState<KitDensity>("default");
  const [rounded, setRounded] = useState<KitRounded>("md");
  const [chipSelected, setChipSelected] = useState(false);
  const code = [
    `<Button variant="${variant}" color="${color}" rounded="${rounded}">`,
    `<Chip variant="${variant}" color="${color}" density="${density}">`,
    `<Card density="${density}">`,
  ].join("\n");
  return (
    // As duas colunas de escolhas seguem a largura do próprio quadro (a coluna
    // de texto), não a da tela: com a lateral aberta, 820 de tela é pouco.
    <div className="@container my-4 overflow-hidden rounded-lg border border-border bg-card">
      <div className="grid gap-4 border-b border-border p-4 @xl:grid-cols-2 @lg:p-5">
        <Picker
          label={text.pickers.variant}
          values={VARIANTS}
          value={variant}
          onChange={setVariant}
        />
        <Picker label={text.pickers.color} values={kitTones} value={color} onChange={setColor} />
        <Picker
          label={text.pickers.density}
          values={DENSITIES}
          value={density}
          onChange={setDensity}
        />
        <Picker
          label={text.pickers.rounded}
          values={ROUNDED}
          value={rounded}
          onChange={setRounded}
        />
      </div>
      <section aria-label={text.preview} className="flex flex-col gap-4 bg-background p-4 @lg:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant={variant}
            color={color}
            rounded={rounded}
            prependIcon={<ReceiptTextIcon aria-hidden />}
          >
            {text.sample.action}
          </Button>
          <Chip
            variant={variant}
            color={color}
            density={density}
            selected={chipSelected}
            onClick={() => setChipSelected((value) => !value)}
          >
            {text.sample.chip}
          </Chip>
        </div>
        <Card title={text.sample.cardTitle} density={density} headingLevel={3}>
          <p className="text-body text-muted-foreground">{text.sample.cardBody}</p>
        </Card>
      </section>
      <CodeBlock
        code={code}
        language="tsx"
        title={text.code}
        className="rounded-none border-0 border-t border-border bg-transparent dark:bg-transparent"
      />
    </div>
  );
}

/** Uma amostra de superfície: o contorno vem daqui, a cor do vocabulário. */
function Sample({ variant, color }: { variant: KitVariant; color: KitColor }) {
  const surface = surfaceProps(variant, color);
  return (
    <span
      style={surface.style}
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-md border border-transparent px-4 text-ui",
        surface.className,
      )}
    >
      {variant}
    </span>
  );
}

/** Cada cor (tom do kit ou cor livre) em cada variante, no tema em vigor. */
export function SurfaceGrid({ colors }: { colors: "tones" | "free" }) {
  const { messages } = useSiteLocale();
  const rows: readonly KitColor[] = colors === "tones" ? kitTones : FREE_COLORS;
  // Larga demais para o celular: rola dentro da moldura, que é parada de Tab
  // para o teclado rolar.
  return (
    <div
      role="region"
      aria-label={messages.foundations.vocabulary.grid}
      tabIndex={0}
      className="my-4 overflow-x-auto rounded-lg border border-border focus-visible:focus-outline"
    >
      <table className="w-full min-w-[40rem] border-collapse text-ui">
        <thead className="bg-muted text-meta text-muted-foreground">
          <tr>
            <th scope="col" className="px-3 py-2 text-start font-medium">
              color
            </th>
            {VARIANTS.map((variant) => (
              <th key={variant} scope="col" className="px-3 py-2 text-start font-medium">
                {variant}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((color) => (
            <tr key={color} className="border-t border-border">
              <th scope="row" className="px-3 py-2 text-start font-normal">
                <code className="font-mono text-meta">{color}</code>
              </th>
              {VARIANTS.map((variant) => (
                <td key={variant} className="px-3 py-2">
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

/** As três densidades lado a lado, em cada escala (`field`, `row`, `block`). */
export function DensityScales() {
  return (
    <div className="my-4 flex flex-col gap-6 rounded-lg border border-border bg-background p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3">
        {DENSITIES.map((density) => (
          <span
            key={density}
            className={cn(
              "inline-flex items-center rounded-sm border border-input bg-card px-2.5 text-body",
              densityClass(density, "field"),
            )}
          >
            field · {density}
          </span>
        ))}
      </div>
      <div className="flex flex-col rounded-lg border border-border bg-card">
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
