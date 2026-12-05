import { useId, useMemo, useState } from "react";
import { z } from "zod";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Chip } from "@geminexus/reactify/components/content/chip/chip";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import { FormSubmitError } from "@geminexus/reactify/components/form/form-submit-error";
import { SelectField } from "@geminexus/reactify/components/form/fields/select-field";
import { TextField } from "@geminexus/reactify/components/form/fields/text-field";
import { List } from "@geminexus/reactify/components/data/list/list";
import { Pagination } from "@geminexus/reactify/components/navigation/pagination/pagination";
import {
  applyMask,
  breakpointQuery,
  createKitErrorMap,
  maskPresets,
  parseMoney,
  rules,
  unmask,
  useBreakpoint,
  useCollection,
  useContainerDisplay,
  useDisplay,
  useElementSize,
  useFormat,
  useMediaQuery,
  useResponsiveValue,
  type MaskPreset,
} from "@geminexus/reactify/helpers";
import { KitProvider, useKit } from "@geminexus/reactify/lib/kit-provider";
import { enUSMessages } from "@geminexus/reactify/lib/messages/en-US";
import { Input } from "@geminexus/reactify/primitives/input";
import { Label } from "@geminexus/reactify/primitives/label";

// Os exemplos de Fundamentos/Utilitários (`legacy/utilitarios.mdx`). Tudo o
// que os quadros usam dos helpers vem do subcaminho
// `@geminexus/reactify/helpers`, como no app.

const presetLabels = {
  cpf: "CPF",
  cnpj: "CNPJ",
  phone: "Telefone",
  cep: "CEP",
} satisfies Record<MaskPreset, string>;

/** Um preset por botão; o texto digitado passa por `applyMask` e `unmask`. */
export function MaskPlayground() {
  // Começa preenchido para o quadro já mostrar `applyMask` e `unmask`.
  const [preset, setPreset] = useState<MaskPreset>("cnpj");
  const [value, setValue] = useState("12abc34501de35");
  const inputId = useId();
  return (
    <div className="flex max-w-md flex-col gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Máscara">
        {maskPresets.map((item) => (
          <Button
            key={item}
            variant={item === preset ? "flat" : "outlined"}
            aria-pressed={item === preset}
            onClick={() => setPreset(item)}
          >
            {presetLabels[item]}
          </Button>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={inputId}>Valor</Label>
        <Input id={inputId} value={value} onChange={(event) => setValue(event.target.value)} />
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
        <dt className="text-muted-foreground">applyMask</dt>
        <dd className="m-0 font-mono">{applyMask(value, preset)}</dd>
        <dt className="text-muted-foreground">unmask</dt>
        <dd className="m-0 font-mono">{unmask(value, preset)}</dd>
      </dl>
    </div>
  );
}

const customerSchema = z.object({
  cpf: rules.cpf(),
  cnpj: rules.cnpj(),
  phone: rules.phone({ required: false }),
  cep: rules.cep(),
  email: z.email(),
});

/**
 * O cadastro com as regras do kit. O envio devolve o erro do servidor no campo
 * `cnpj`, como um app que converte a resposta da API em `FormSubmitError`.
 */
export function CustomerForm() {
  return (
    <div className="max-w-2xl">
      <FormBuilder
        schema={customerSchema}
        // Campo de texto sem valor inicial começa `undefined`, e o `z.string()`
        // de `required: false` só aceita `""`.
        defaultValues={{ cpf: "", cnpj: "", phone: "", cep: "", email: "" }}
        submitLabel="Cadastrar cliente"
        onSubmit={async () => {
          throw new FormSubmitError({
            fieldErrors: { cnpj: "Já existe um cliente com este CNPJ." },
          });
        }}
        sections={[
          {
            title: "Cadastrar cliente",
            fields: [
              { type: "text", name: "cpf", label: "CPF", mask: "cpf", colSpan: 6 },
              { type: "text", name: "cnpj", label: "CNPJ", mask: "cnpj", colSpan: 6 },
              { type: "text", name: "phone", label: "Telefone", mask: "phone", colSpan: 6 },
              { type: "text", name: "cep", label: "CEP", mask: "cep", colSpan: 6 },
              { type: "text", name: "email", label: "E-mail" },
            ],
          },
        ]}
      />
    </div>
  );
}

/** O mesmo formulário sob um `KitProvider` em inglês: as mensagens das regras mudam. */
export function CustomerFormEnglish() {
  return (
    <KitProvider locale="en-US" currency="USD" messages={enUSMessages}>
      <CustomerForm />
    </KitProvider>
  );
}

/** `safeParse` do schema fora do formulário, com o mapa de erros do kit. */
export function StandaloneCheck() {
  const { messages, locale } = useKit();
  const errorMap = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
  function check(input: string) {
    const result = rules.cpf().safeParse(input, { error: errorMap });
    return result.success ? "CPF válido." : (result.error.issues[0]?.message ?? "");
  }

  // Começa com um CPF de dígito errado já validado, para o quadro mostrar o erro.
  const [value, setValue] = useState("52998224724");
  const [status, setStatus] = useState(() => check("52998224724"));
  const inputId = useId();

  function validate() {
    setStatus(check(value));
  }

  return (
    <div className="flex max-w-md flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor={inputId}>CPF</Label>
        <Input id={inputId} value={value} onChange={(event) => setValue(event.target.value)} />
      </div>
      <div className="flex items-center gap-3">
        <Button onClick={validate}>Validar</Button>
        <p role="status" className="m-0 text-body">
          {status}
        </p>
      </div>
    </div>
  );
}

// Meio-dia no horário local: o dia mostrado é o mesmo em qualquer fuso.
const orderDate = new Date(2026, 2, 9, 12);

function FormatRows() {
  const { locale, currency, formatNumber, formatDate, formatCount, formatBytes } = useFormat();
  const money = formatNumber("currency", 1234.5) ?? "";
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
      <dt className="text-muted-foreground">formatNumber</dt>
      <dd className="m-0">{money}</dd>
      <dt className="text-muted-foreground">formatDate</dt>
      <dd className="m-0">{formatDate(orderDate, "date")}</dd>
      <dt className="text-muted-foreground">formatCount</dt>
      <dd className="m-0">{formatCount(48210)}</dd>
      <dt className="text-muted-foreground">formatBytes</dt>
      <dd className="m-0">{formatBytes(1536)}</dd>
      <dt className="text-muted-foreground">parseMoney</dt>
      <dd className="m-0">{String(parseMoney(money, locale, currency))}</dd>
    </dl>
  );
}

const formatLocales = {
  "pt-BR": { currency: "BRL", label: "pt-BR · BRL" },
  "en-US": { currency: "USD", label: "en-US · USD" },
} as const;

type FormatLocale = keyof typeof formatLocales;

/** Os formatadores do `useFormat`, com o `locale` do provider trocado por botão. */
export function FormatPanel() {
  const [locale, setLocale] = useState<FormatLocale>("pt-BR");
  return (
    <div className="flex max-w-md flex-col gap-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Locale">
        {(Object.keys(formatLocales) as FormatLocale[]).map((item) => (
          <Button
            key={item}
            variant={item === locale ? "flat" : "outlined"}
            aria-pressed={item === locale}
            onClick={() => setLocale(item)}
          >
            {formatLocales[item].label}
          </Button>
        ))}
      </div>
      <KitProvider locale={locale} currency={formatLocales[locale].currency}>
        <FormatRows />
      </KitProvider>
    </div>
  );
}

/** O breakpoint `md` (768px) lido por `useMediaQuery`. */
export function MediaQueryBadge() {
  const fromMd = useMediaQuery(breakpointQuery("md"));
  return <Chip>{fromMd ? "A partir de md (768px)" : "Abaixo de md (768px)"}</Chip>;
}

const products = [
  { sku: "CAF-250", name: "Café torrado em grãos 250 g", price: 38.9, stock: 124 },
  { sku: "CAN-350", name: "Caneca de cerâmica esmaltada 350 ml", price: 54, stock: 37 },
  { sku: "FIL-102", name: "Filtro de papel nº 102, caixa com 40", price: 12.5, stock: 410 },
  { sku: "PRE-600", name: "Prensa francesa de vidro 600 ml", price: 149, stock: 0 },
  { sku: "MOE-MAN", name: "Moedor manual com regulagem de moagem", price: 219, stock: 12 },
  { sku: "GAR-1L", name: "Garrafa térmica de inox 1 litro", price: 129.9, stock: 58 },
];

/**
 * A engine de breakpoints para o dev: um painel com largura ajustável, medido pelo
 * `useContainerDisplay` e pelo `useElementSize`, com uma grade de produtos em
 * `useResponsiveValue({ base: 1, sm: 2, md: 3 }, { container })`. Ao lado, o
 * `useDisplay()` da tela, que não muda com o painel.
 */
export function ContainerBreakpoints() {
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const [width, setWidth] = useState(860);
  const sliderId = useId();
  const { formatNumber } = useFormat();
  const screen = useDisplay();
  const screenFromMd = useBreakpoint("md");
  const box = useContainerDisplay(panel);
  const size = useElementSize(panel);
  const columns = useResponsiveValue({ base: 1, sm: 2, md: 3 }, { container: panel }) ?? 1;

  return (
    <div className="flex flex-col gap-4">
      <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-body">
        <div className="flex items-center gap-2">
          <dt className="text-muted-foreground">Tela (useDisplay)</dt>
          <dd className="m-0">
            <Chip>{screen.name}</Chip>
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="text-muted-foreground">Tela ≥ md (useBreakpoint)</dt>
          <dd className="m-0">
            <Chip>{screenFromMd ? "sim" : "não"}</Chip>
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="text-muted-foreground">Contêiner (useContainerDisplay)</dt>
          <dd className="m-0" data-testid="container-name">
            <Chip color="primary">{box.measured ? box.name : "medindo"}</Chip>
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <dt className="text-muted-foreground">Largura medida (useElementSize)</dt>
          <dd className="m-0 tabular-nums">
            {size ? `${formatNumber("integer", Math.round(size.width))} px` : "—"}
          </dd>
        </div>
      </dl>
      <div className="flex max-w-md items-center gap-3">
        <Label htmlFor={sliderId} className="shrink-0">
          Largura do painel
        </Label>
        <input
          id={sliderId}
          type="range"
          min={320}
          max={1100}
          step={10}
          value={width}
          onChange={(event) => setWidth(Number(event.target.value))}
          className="w-full accent-primary"
        />
      </div>
      <section
        ref={setPanel}
        aria-label="Catálogo de produtos"
        style={{ width }}
        className="@container flex max-w-full flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground"
      >
        {/* Só CSS, sem JS: a variante `@kit-md:` lê o mesmo breakpoint do contêiner. */}
        <p className="m-0 text-caption text-muted-foreground">
          <span className="@kit-md:hidden">Pelo CSS (@kit-md:): abaixo de md</span>
          <span className="hidden @kit-md:inline">Pelo CSS (@kit-md:): md ou mais</span>
        </p>
        <ul
          aria-label="Produtos"
          className="m-0 grid list-none gap-3 p-0"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {products.map((product) => (
            <li
              key={product.sku}
              className="flex flex-col gap-1 rounded-md border border-border p-3 text-body"
            >
              <span className="font-medium">{product.name}</span>
              <span className="font-mono text-caption text-muted-foreground">{product.sku}</span>
              <span className="flex items-baseline justify-between gap-2">
                <span className="tabular-nums">{formatNumber("currency", product.price)}</span>
                <span className="text-caption text-muted-foreground tabular-nums">
                  {product.stock === 0
                    ? "Sem estoque"
                    : `${formatNumber("integer", product.stock)} em estoque`}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

interface CatalogProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  /** Unidades vendidas no mês: a ordem "mais vendidos". */
  sold: number;
}

const catalog: CatalogProduct[] = [
  { id: "p01", name: "Café torrado em grãos 250 g", category: "Cafés", price: 38.9, sold: 412 },
  { id: "p02", name: "Café moído extraforte 500 g", category: "Cafés", price: 29.5, sold: 655 },
  { id: "p03", name: "Caneca de cerâmica 350 ml", category: "Utensílios", price: 54, sold: 98 },
  { id: "p04", name: "Filtro de papel nº 102", category: "Acessórios", price: 12.5, sold: 870 },
  { id: "p05", name: "Prensa francesa 600 ml", category: "Utensílios", price: 149, sold: 41 },
  { id: "p06", name: "Moedor manual de café", category: "Utensílios", price: 219, sold: 27 },
  {
    id: "p07",
    name: "Garrafa térmica de inox 1 l",
    category: "Utensílios",
    price: 129.9,
    sold: 133,
  },
  { id: "p08", name: "Chá-mate tostado 250 g", category: "Chás", price: 14.9, sold: 302 },
  { id: "p09", name: "Açúcar demerara 1 kg", category: "Mercearia", price: 9.8, sold: 520 },
  { id: "p10", name: "Biscoito amanteigado 200 g", category: "Mercearia", price: 11.9, sold: 377 },
  { id: "p11", name: "Coador de pano com cabo", category: "Acessórios", price: 18, sold: 64 },
  { id: "p12", name: "Chaleira de bico fino 1 l", category: "Utensílios", price: 189, sold: 19 },
];

// Fora do render, como pede o `useCollection`: o mesmo objeto a cada render.
const catalogOptions = {
  // Ordem própria: "mais vendidos" não é um campo, é uma regra do catálogo.
  sortBy: { bestSellers: (a: CatalogProduct, b: CatalogProduct) => b.sold - a.sold },
  search: { keys: ["name", "category"] },
  defaultState: { pageSize: 6, sort: { id: "bestSellers", desc: false } },
} as const;

const catalogSorts = [
  { value: "bestSellers", label: "Mais vendidos" },
  { value: "price", label: "Menor preço" },
  { value: "name", label: "Nome (A–Z)" },
];

/**
 * O motor de dados para o dev: `useCollection` faz a busca, a ordem e a
 * página em memória; a `List` (em grade) só mostra, e a `Pagination` troca a
 * página. A ordem "mais vendidos" vem de um `sortBy` próprio.
 */
export function CollectionEngine() {
  const { formatNumber, formatCount } = useFormat();
  const products = useCollection(catalog, catalogOptions);
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <TextField
          label="Buscar produto"
          placeholder="Nome ou categoria"
          value={products.state.search ?? ""}
          onChange={(text) => products.setSearch(text ?? "")}
        />
        <SelectField
          label="Ordenar por"
          options={catalogSorts}
          value={products.state.sort?.id ?? "bestSellers"}
          onChange={(id) => products.setSort({ id: id ?? "bestSellers", desc: false })}
        />
      </div>
      <List
        layout="grid"
        label="Produtos"
        items={products.items}
        empty={{ title: "Nenhum produto encontrado", description: "Tente outro nome." }}
        render={(product) => ({
          id: product.id,
          title: product.name,
          description: product.category,
          details: (
            <>
              <span className="tabular-nums">{formatNumber("currency", product.price)}</span>
              <span className="tabular-nums">{formatCount(product.sold)} vendidos</span>
            </>
          ),
        })}
      />
      {products.pageCount > 1 && (
        <Pagination
          page={products.page}
          pageCount={products.pageCount}
          onPageChange={products.setPage}
        />
      )}
    </div>
  );
}
