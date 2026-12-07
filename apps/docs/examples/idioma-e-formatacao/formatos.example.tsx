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
  // #region use-format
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
  // #endregion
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

export default function NumberFormats() {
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
