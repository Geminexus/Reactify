# Idioma e formatação

O locale e a moeda do provider mudam números, datas, ordem de texto e os textos do kit juntos; useFormat entrega os mesmos formatadores ao app.

Três props do `KitProvider` decidem o idioma do kit: `locale` (padrão `"pt-BR"`), `currency` (ISO 4217, padrão `"BRL"`) e `messages`. Trocar o `locale` muda tudo junto: os textos do kit, os números, as datas, o calendário, a validação e a ordem de texto da `DataTable`. Nenhuma peça cria o próprio `Intl`.

## Números e datas

`useFormat()` entrega os formatadores já ligados ao `locale` e à `currency` do provider, para o app formatar como o kit.

```tsx
const { formatNumber, formatDate, formatCount, formatBytes } = useFormat();
const rows: [string, string | undefined][] = [
  ['formatNumber("currency", …)', formatNumber("currency", sample.total)],
  ['formatNumber("integer", …)', formatNumber("integer", sample.itemsSold)],
  ['formatNumber("decimal", …)', formatNumber("decimal", sample.weight)],
  ['formatNumber("percent", …)', formatNumber("percent", sample.discount)],
  ['formatNumber("duration", …)', formatNumber("duration", sample.processing)],
  ['formatNumber("compact", …)', formatNumber("compact", sample.views)],
  ['formatDate(…, "date")', formatDate(sample.issuedAt, "date")],
  ['formatDate(…, "datetime")', formatDate(sample.issuedAt, "datetime")],
  ['formatDate(…, "time")', formatDate(sample.issuedAt, "time")],
  ["formatCount(…)", formatCount(sample.itemsSold)],
  ["formatBytes(…)", formatBytes(sample.attachment)],
];
```

### Os formatos em dois locales

```tsx title="formatos.tsx"
import { ButtonToggle, KitProvider, useFormat } from "@geminexus/reactify";
import { Fragment, useState } from "react";

const locales = {
  "pt-BR": { currency: "BRL", label: "pt-BR · BRL" },
  "en-US": { currency: "USD", label: "en-US · USD" },
} as const;

type Locale = keyof typeof locales;

// Valores de amostra de uma loja: total da fatura, itens vendidos no mês,
// desconto, peso, tempo de processamento, visitas e o anexo da nota.
const sample = {
  total: 4380,
  itemsSold: 1482,
  discount: 0.075,
  weight: 12.5,
  processing: 95_000,
  views: 48_210,
  attachment: 1_830_000,
  issuedAt: "2026-12-09T14:30:00",
};

/** Cada formato com um valor de amostra; à esquerda, a chamada. */
function Formats() {
  const { formatNumber, formatDate, formatCount, formatBytes } = useFormat();
  const rows: [string, string | undefined][] = [
    ['formatNumber("currency", …)', formatNumber("currency", sample.total)],
    ['formatNumber("integer", …)', formatNumber("integer", sample.itemsSold)],
    ['formatNumber("decimal", …)', formatNumber("decimal", sample.weight)],
    ['formatNumber("percent", …)', formatNumber("percent", sample.discount)],
    ['formatNumber("duration", …)', formatNumber("duration", sample.processing)],
    ['formatNumber("compact", …)', formatNumber("compact", sample.views)],
    ['formatDate(…, "date")', formatDate(sample.issuedAt, "date")],
    ['formatDate(…, "datetime")', formatDate(sample.issuedAt, "datetime")],
    ['formatDate(…, "time")', formatDate(sample.issuedAt, "time")],
    ["formatCount(…)", formatCount(sample.itemsSold)],
    ["formatBytes(…)", formatBytes(sample.attachment)],
  ];
  return (
    <table className="w-full border-collapse text-body">
      <tbody>
        {rows.map(([call, result]) => (
          <tr key={call} className="border-b border-border last:border-b-0">
            <th scope="row" className="py-2 pr-3 text-left font-normal">
              <code className="font-mono text-meta text-muted-foreground">
                {/* Quebra só depois do `(` ou da vírgula, nunca no meio do nome. */}
                {call.split("(").map((part, index) => (
                  <Fragment key={part}>
                    {index > 0 && "("}
                    {index > 0 && <wbr />}
                    {part}
                  </Fragment>
                ))}
              </code>
            </th>
            <td className="py-2 text-right whitespace-nowrap tabular-nums">{result}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function NumberFormats() {
  const [locale, setLocale] = useState<Locale>("pt-BR");
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <ButtonToggle
        label="Locale e moeda"
        mandatory
        value={[locale]}
        onValueChange={([next]) => next && setLocale(next as Locale)}
        items={Object.entries(locales).map(([value, { label }]) => ({ value, label }))}
      />
      <div lang={locale}>
        <KitProvider locale={locale} currency={locales[locale].currency}>
          <Formats />
        </KitProvider>
      </div>
    </div>
  );
}
```

| Formato    | O que mostra                                                  |
| ---------- | ------------------------------------------------------------- |
| `integer`  | número inteiro, com separador de milhar                       |
| `decimal`  | número com casas (`fractionDigits` fixa quantas)              |
| `percent`  | fração como porcentagem (`0.075` vira 7,5%)                   |
| `currency` | a moeda do provider, com as casas dela                        |
| `duration` | milissegundos como duração                                    |
| `compact`  | contagem exata abaixo de 10 mil e compacta acima ("48,2 mil") |

Os mesmos nomes valem no `format` das peças de dados (`Metric`, colunas da `DataTable`). `formatDate` aceita `"date"`, `"datetime"` (o padrão) e `"time"`; `compareText` ordena pelo `Intl.Collator`, sem caixa nem acento e com números na ordem natural.

Fora de um componente

As funções puras de `helpers` (`formatNumber`, `formatDate`, `formatCount`, `formatBytes`, `compareText`) recebem o locale como argumento, sem padrão: use-as num script, num teste ou no servidor, onde não há provider. `formatNumber("currency", …)` sem moeda lança erro.

## Plural

Texto com contagem escolhe a forma pela regra do idioma, nunca por `=== 1`: `formatPlural(contagem, formas)` do `useFormat()` (ou `formatPlural(contagem, formas, locale)` de `helpers`, fora de um componente). As formas são as categorias do `Intl.PluralRules` (`one`, `few`, `many`, `other`…), e `#` vira a contagem formatada no locale: `formatPlural(1200, { one: "# pedido", other: "# pedidos" })` dá "1.200 pedidos" em pt-BR. Uma chave numérica (`0`, `1`) casa a contagem exata e vence a categoria.

**Atenção ao zero em português:** o `Intl` põe o 0 na forma `one`, e a contagem zero sai "0 pedido". Quando a contagem pode ser zero, passe a chave `0`: `{ 0: "Nenhum pedido", one: "# pedido", other: "# pedidos" }`.

As mensagens do kit com contagem (seleção, resumo da tabela, arquivos, níveis ocultos, pendências da navegação) usam o mesmo caminho, então mudam junto com o `locale`.

## Textos do kit

Sem `messages`, o `locale` escolhe o catálogo que o kit traz: pt-BR ou en-US (`enUSMessages`). `messages` aceita duas formas:

- **Objeto parcial** (`{ retry: "…" }`): troca só aqueles textos, por cima do catálogo do `locale`.
- **Mapa por locale** (`{ es: { … } }`): a chave é o locale ou só a língua; a entrada do `locale` em vigor entra por cima do catálogo embutido dele. É o caminho para um idioma que o kit não traz: o que faltar cai no pt-BR.

```tsx
// Troca parcial: só estes textos mudam; o resto vem do catálogo do `locale`.
const storeTexts: Partial<KitMessages> = {
  retry: "Recarregar pedidos",
  selectPlaceholder: "Selecione",
};

// Mapa por locale: um idioma que o kit não traz. O que faltar cai no pt-BR.
const spanish: KitMessagesByLocale = {
  es: {
    retry: "Reintentar",
    loadError: "No se pudo cargar",
    selectPlaceholder: "Elige una opción",
  },
};
```

### Troca parcial e outro idioma

```tsx title="mensagens.tsx"
import {
  ButtonToggle,
  KitProvider,
  QueryState,
  SelectField,
  type KitMessages,
  type KitMessagesByLocale,
} from "@geminexus/reactify";
import { useState } from "react";

// Troca parcial: só estes textos mudam; o resto vem do catálogo do `locale`.
const storeTexts: Partial<KitMessages> = {
  retry: "Recarregar pedidos",
  selectPlaceholder: "Selecione",
};

// Mapa por locale: um idioma que o kit não traz. O que faltar cai no pt-BR.
const spanish: KitMessagesByLocale = {
  es: {
    retry: "Reintentar",
    loadError: "No se pudo cargar",
    selectPlaceholder: "Elige una opción",
  },
};

const setups = {
  kit: { label: "Do kit", locale: "pt-BR", messages: undefined, field: "Transportadora" },
  partial: {
    label: "Parcial",
    locale: "pt-BR",
    messages: storeTexts,
    field: "Transportadora",
  },
  spanish: { label: "Espanhol", locale: "es-ES", messages: spanish, field: "Transportista" },
} as const;

type Setup = keyof typeof setups;

const carriers = [
  { value: "rota-sul", label: "Rota Sul" },
  { value: "expresso-norte", label: "Expresso Norte" },
];

function KitTexts() {
  const [setup, setSetup] = useState<Setup>("partial");
  // O rótulo do campo é texto do app: ele traduz o dele; o kit traduz o seu.
  const { locale, messages, field } = setups[setup];
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ButtonToggle
        label="Mensagens"
        mandatory
        value={[setup]}
        onValueChange={([next]) => next && setSetup(next as Setup)}
        items={Object.entries(setups).map(([value, { label }]) => ({ value, label }))}
      />
      <div lang={locale} className="flex flex-col gap-4">
        <KitProvider locale={locale} messages={messages}>
          <SelectField label={field} options={carriers} />
          <QueryState
            query={{
              status: "error",
              error: { status: 503 },
              refetch: () => {},
            }}
          >
            {() => null}
          </QueryState>
        </KitProvider>
      </div>
    </div>
  );
}
```

As chaves são as do tipo `KitMessages`; chave desconhecida não compila no objeto parcial. Um `locale` sem catálogo e sem entrada no mapa cai no pt-BR, com um aviso no console. Para o calendário numa língua que o kit não traz, passe também `dateLocale` (de `react-day-picker/locale`).

## Um trecho em outro idioma

Um `KitProvider` dentro de outro herda o que não passa e vale só na subárvore: uma fatura em inglês dentro do app em português, por exemplo. Ponha `lang` no elemento em volta, para o leitor de tela ler na língua certa. O exemplo completo está em [KitProvider](https://geminexus.github.io/Reactify/componentes/kit-provider.md).
