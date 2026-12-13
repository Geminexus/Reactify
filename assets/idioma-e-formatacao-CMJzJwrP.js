import{a as e}from"./components--d_m6tBD.js";import{On as t}from"./base-ui-BfAuwm1M.js";import{n}from"./lib-BE_3nj9W.js";import{r}from"./define-D4OSswxm.js";import{n as i,t as a}from"./details-DEyVBJfZ.js";import{t as o}from"./doc-example-CdYhip2Q.js";var s=t(),c=`import { ButtonToggle, KitProvider, useFormat } from "@geminexus/reactify";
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
                {/* Quebra só depois do \`(\` ou da vírgula, nunca no meio do nome. */}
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
`,l=`import {
  ButtonToggle,
  KitProvider,
  QueryState,
  SelectField,
  type KitMessages,
  type KitMessagesByLocale,
} from "@geminexus/reactify";
import { useState } from "react";

// #region messages
// Troca parcial: só estes textos mudam; o resto vem do catálogo do \`locale\`.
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
// #endregion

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

export default function KitTexts() {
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
`,u={toc:[{id:`números-e-datas`,title:`Números e datas`,level:2},{id:`os-formatos-em-dois-locales`,title:`Os formatos em dois locales`,level:3},{id:`plural`,title:`Plural`,level:2},{id:`textos-do-kit`,title:`Textos do kit`,level:2},{id:`troca-parcial-e-outro-idioma`,title:`Troca parcial e outro idioma`,level:3},{id:`um-trecho-em-outro-idioma`,title:`Um trecho em outro idioma`,level:2}]};function d(e){let t={a:`a`,code:`code`,h2:`h2`,li:`li`,p:`p`,pre:`pre`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,ul:`ul`,...n(),...e.components};return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)(t.p,{children:[`Três props do `,(0,s.jsx)(t.code,{children:`KitProvider`}),` decidem o idioma do kit: `,(0,s.jsx)(t.code,{children:`locale`}),` (padrão `,(0,s.jsx)(t.code,{children:`"pt-BR"`}),`), `,(0,s.jsx)(t.code,{children:`currency`}),` (ISO 4217, padrão `,(0,s.jsx)(t.code,{children:`"BRL"`}),`) e `,(0,s.jsx)(t.code,{children:`messages`}),`. Trocar o `,(0,s.jsx)(t.code,{children:`locale`}),` muda tudo junto: os textos do kit, os números, as datas, o calendário, a validação e a ordem de texto da `,(0,s.jsx)(t.code,{children:`DataTable`}),`. Nenhuma peça cria o próprio `,(0,s.jsx)(t.code,{children:`Intl`}),`.`]}),`
`,(0,s.jsx)(t.h2,{id:`números-e-datas`,children:`Números e datas`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`useFormat()`}),` entrega os formatadores já ligados ao `,(0,s.jsx)(t.code,{children:`locale`}),` e à `,(0,s.jsx)(t.code,{children:`currency`}),` do provider, para o app formatar como o kit.`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`const { formatNumber, formatDate, formatCount, formatBytes } = useFormat();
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
`})}),`
`,(0,s.jsx)(o,{title:`Os formatos em dois locales`,example:r(`idioma-e-formatacao-formatos`,{"formatos.tsx":c}),id:`os-formatos-em-dois-locales`}),`
`,(0,s.jsxs)(t.table,{children:[(0,s.jsx)(t.thead,{children:(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.th,{children:`Formato`}),(0,s.jsx)(t.th,{children:`O que mostra`})]})}),(0,s.jsxs)(t.tbody,{children:[(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`integer`})}),(0,s.jsx)(t.td,{children:`número inteiro, com separador de milhar`})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`decimal`})}),(0,s.jsxs)(t.td,{children:[`número com casas (`,(0,s.jsx)(t.code,{children:`fractionDigits`}),` fixa quantas)`]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`percent`})}),(0,s.jsxs)(t.td,{children:[`fração como porcentagem (`,(0,s.jsx)(t.code,{children:`0.075`}),` vira 7,5%)`]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`currency`})}),(0,s.jsx)(t.td,{children:`a moeda do provider, com as casas dela`})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`duration`})}),(0,s.jsx)(t.td,{children:`milissegundos como duração`})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`compact`})}),(0,s.jsx)(t.td,{children:`contagem exata abaixo de 10 mil e compacta acima ("48,2 mil")`})]})]})]}),`
`,(0,s.jsxs)(t.p,{children:[`Os mesmos nomes valem no `,(0,s.jsx)(t.code,{children:`format`}),` das peças de dados (`,(0,s.jsx)(t.code,{children:`Metric`}),`, colunas da `,(0,s.jsx)(t.code,{children:`DataTable`}),`). `,(0,s.jsx)(t.code,{children:`formatDate`}),` aceita `,(0,s.jsx)(t.code,{children:`"date"`}),`, `,(0,s.jsx)(t.code,{children:`"datetime"`}),` (o padrão) e `,(0,s.jsx)(t.code,{children:`"time"`}),`; `,(0,s.jsx)(t.code,{children:`compareText`}),` ordena pelo `,(0,s.jsx)(t.code,{children:`Intl.Collator`}),`, sem caixa nem acento e com números na ordem natural.`]}),`
`,(0,s.jsxs)(a,{children:[(0,s.jsx)(i,{children:`Fora de um componente`}),(0,s.jsxs)(t.p,{children:[`As funções puras de `,(0,s.jsx)(t.code,{children:`helpers`}),` (`,(0,s.jsx)(t.code,{children:`formatNumber`}),`, `,(0,s.jsx)(t.code,{children:`formatDate`}),`, `,(0,s.jsx)(t.code,{children:`formatCount`}),`, `,(0,s.jsx)(t.code,{children:`formatBytes`}),`, `,(0,s.jsx)(t.code,{children:`compareText`}),`) recebem o locale como argumento, sem padrão: use-as num script, num teste ou no servidor, onde não há provider. `,(0,s.jsx)(t.code,{children:`formatNumber("currency", …)`}),` sem moeda lança erro.`]})]}),`
`,(0,s.jsx)(t.h2,{id:`plural`,children:`Plural`}),`
`,(0,s.jsxs)(t.p,{children:[`Texto com contagem escolhe a forma pela regra do idioma, nunca por `,(0,s.jsx)(t.code,{children:`=== 1`}),`: `,(0,s.jsx)(t.code,{children:`formatPlural(contagem, formas)`}),` do `,(0,s.jsx)(t.code,{children:`useFormat()`}),` (ou `,(0,s.jsx)(t.code,{children:`formatPlural(contagem, formas, locale)`}),` de `,(0,s.jsx)(t.code,{children:`helpers`}),`, fora de um componente). As formas são as categorias do `,(0,s.jsx)(t.code,{children:`Intl.PluralRules`}),` (`,(0,s.jsx)(t.code,{children:`one`}),`, `,(0,s.jsx)(t.code,{children:`few`}),`, `,(0,s.jsx)(t.code,{children:`many`}),`, `,(0,s.jsx)(t.code,{children:`other`}),`…), e `,(0,s.jsx)(t.code,{children:`#`}),` vira a contagem formatada no locale: `,(0,s.jsx)(t.code,{children:`formatPlural(1200, { one: "# pedido", other: "# pedidos" })`}),` dá "1.200 pedidos" em pt-BR. Uma chave numérica (`,(0,s.jsx)(t.code,{children:`0`}),`, `,(0,s.jsx)(t.code,{children:`1`}),`) casa a contagem exata e vence a categoria.`]}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.strong,{children:`Atenção ao zero em português:`}),` o `,(0,s.jsx)(t.code,{children:`Intl`}),` põe o 0 na forma `,(0,s.jsx)(t.code,{children:`one`}),`, e a contagem zero sai "0 pedido". Quando a contagem pode ser zero, passe a chave `,(0,s.jsx)(t.code,{children:`0`}),`: `,(0,s.jsx)(t.code,{children:`{ 0: "Nenhum pedido", one: "# pedido", other: "# pedidos" }`}),`.`]}),`
`,(0,s.jsxs)(t.p,{children:[`As mensagens do kit com contagem (seleção, resumo da tabela, arquivos, níveis ocultos, pendências da navegação) usam o mesmo caminho, então mudam junto com o `,(0,s.jsx)(t.code,{children:`locale`}),`.`]}),`
`,(0,s.jsx)(t.h2,{id:`textos-do-kit`,children:`Textos do kit`}),`
`,(0,s.jsxs)(t.p,{children:[`Sem `,(0,s.jsx)(t.code,{children:`messages`}),`, o `,(0,s.jsx)(t.code,{children:`locale`}),` escolhe o catálogo que o kit traz: pt-BR ou en-US (`,(0,s.jsx)(t.code,{children:`enUSMessages`}),`). `,(0,s.jsx)(t.code,{children:`messages`}),` aceita duas formas:`]}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`Objeto parcial`}),` (`,(0,s.jsx)(t.code,{children:`{ retry: "…" }`}),`): troca só aqueles textos, por cima do catálogo do `,(0,s.jsx)(t.code,{children:`locale`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`Mapa por locale`}),` (`,(0,s.jsx)(t.code,{children:`{ es: { … } }`}),`): a chave é o locale ou só a língua; a entrada do `,(0,s.jsx)(t.code,{children:`locale`}),` em vigor entra por cima do catálogo embutido dele. É o caminho para um idioma que o kit não traz: o que faltar cai no pt-BR.`]}),`
`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`// Troca parcial: só estes textos mudam; o resto vem do catálogo do \`locale\`.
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
`})}),`
`,(0,s.jsx)(o,{title:`Troca parcial e outro idioma`,example:r(`idioma-e-formatacao-mensagens`,{"mensagens.tsx":l}),id:`troca-parcial-e-outro-idioma`}),`
`,(0,s.jsxs)(t.p,{children:[`As chaves são as do tipo `,(0,s.jsx)(t.code,{children:`KitMessages`}),`; chave desconhecida não compila no objeto parcial. Um `,(0,s.jsx)(t.code,{children:`locale`}),` sem catálogo e sem entrada no mapa cai no pt-BR, com um aviso no console. Para o calendário numa língua que o kit não traz, passe também `,(0,s.jsx)(t.code,{children:`dateLocale`}),` (de `,(0,s.jsx)(t.code,{children:`react-day-picker/locale`}),`).`]}),`
`,(0,s.jsx)(t.h2,{id:`um-trecho-em-outro-idioma`,children:`Um trecho em outro idioma`}),`
`,(0,s.jsxs)(t.p,{children:[`Um `,(0,s.jsx)(t.code,{children:`KitProvider`}),` dentro de outro herda o que não passa e vale só na subárvore: uma fatura em inglês dentro do app em português, por exemplo. Ponha `,(0,s.jsx)(t.code,{children:`lang`}),` no elemento em volta, para o leitor de tela ler na língua certa. O exemplo completo está em `,(0,s.jsx)(t.a,{href:`/componentes/kit-provider`,children:`KitProvider`}),`.`]})]})}var f=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,s.jsx)(t,{...e,children:(0,s.jsx)(d,{...e})}):d(e)});export{f as default,u as handle};