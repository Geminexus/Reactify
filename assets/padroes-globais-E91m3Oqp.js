import{a as e}from"./components--d_m6tBD.js";import{On as t}from"./base-ui-BfAuwm1M.js";import{n}from"./lib-BE_3nj9W.js";import{r}from"./define-CIHRzsRu.js";import{n as i,t as a}from"./details-DEyVBJfZ.js";import{t as o}from"./doc-example-C7tFWDyI.js";var s=t(),c=`import {
  Button,
  ButtonToggle,
  Card,
  KitDefaults,
  NumberField,
  SelectField,
  TextField,
} from "@geminexus/reactify";
import { useState } from "react";

// #region defaults
// Fora do componente: o mesmo objeto a cada render.
const stockArea: KitDefaults = {
  // O vocabulário comum, para toda peça da área que o aceita.
  global: { density: "compact" },
  // A moldura de todos os campos: fundo tingido e marca nos obrigatórios.
  Field: { variant: "filled", requiredMark: "required" },
  Button: { variant: "tonal" },
};
// #endregion

const reasons = [
  { value: "count", label: "Contagem do inventário" },
  { value: "damage", label: "Avaria" },
  { value: "return", label: "Devolução de cliente" },
];

function AdjustmentForm() {
  return (
    <Card
      headingLevel={3}
      title="Ajuste de estoque"
      subtitle="Café torrado em grãos 1 kg · CAF-1KG"
    >
      <div className="flex flex-col gap-4">
        <NumberField label="Quantidade contada" defaultValue={18} min={0} suffix="un." required />
        <SelectField label="Motivo" options={reasons} defaultValue="count" required />
        <TextField label="Observação" placeholder="Ex.: caixa aberta no corredor 3" />
        <div className="flex flex-wrap justify-end gap-2">
          <Button>Cancelar</Button>
          <Button color="primary">Salvar ajuste</Button>
        </div>
      </div>
    </Card>
  );
}

export default function StockArea() {
  const [mode, setMode] = useState("area");
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ButtonToggle
        label="Padrões"
        mandatory
        value={[mode]}
        onValueChange={([next]) => next && setMode(next)}
        items={[
          { value: "area", label: "Padrões da área" },
          { value: "kit", label: "Padrões do kit" },
        ]}
      />
      {mode === "area" ? (
        <KitDefaults value={stockArea}>
          <AdjustmentForm />
        </KitDefaults>
      ) : (
        <AdjustmentForm />
      )}
    </div>
  );
}
`,l=`import { Button, Card, Chip, KitDefaults, KitProvider } from "@geminexus/reactify";
import { CameraIcon, CheckIcon, PhoneIcon } from "lucide-react";

// #region mobile
// O app inteiro: botões pequenos e tonais.
const appDefaults: KitDefaults = { Button: { size: "sm", variant: "tonal" } };

// A tela do entregador: no celular, botões grandes para o toque. \`{ mobile: v }\`
// compõe com o padrão em vigor: acima do celular continua valendo o \`sm\` do app.
const driverDefaults: KitDefaults = { Button: { size: { mobile: "lg" } } };
// #endregion

const stops = [
  { id: "1", customer: "Padaria Trigo Fino", address: "Rua Ouro Preto, 120", volumes: 3 },
  { id: "2", customer: "Café Serra Azul", address: "Av. Afonso Pena, 1500", volumes: 1 },
];

export default function DriverScreen() {
  return (
    <KitProvider defaults={appDefaults}>
      <div className="flex w-full flex-col gap-3 p-4">
        <p className="m-0 text-meta text-muted-foreground">Rota Centro · 2 paradas restantes</p>
        <KitDefaults value={driverDefaults}>
          {stops.map((stop) => (
            <Card
              key={stop.id}
              headingLevel={3}
              title={stop.customer}
              subtitle={stop.address}
              actions={
                <Chip variant="tonal" color="progress" density="compact">
                  {stop.volumes === 1 ? "1 volume" : \`\${stop.volumes} volumes\`}
                </Chip>
              }
            >
              <div className="flex flex-wrap gap-2">
                <Button color="primary" prependIcon={<CheckIcon aria-hidden />}>
                  Entregue
                </Button>
                <Button prependIcon={<CameraIcon aria-hidden />}>Foto</Button>
                <Button prependIcon={<PhoneIcon aria-hidden />}>Ligar</Button>
              </div>
            </Card>
          ))}
        </KitDefaults>
      </div>
    </KitProvider>
  );
}
`,u={toc:[{id:`o-formato`,title:`O formato`,level:2},{id:`área-do-estoque`,title:`Área do estoque`,level:3},{id:`por-breakpoint`,title:`Por breakpoint`,level:2},{id:`botões-grandes-no-celular`,title:`Botões grandes no celular`,level:3},{id:`tempos`,title:`Tempos`,level:2},{id:`vibração`,title:`Vibração`,level:2},{id:`precedência`,title:`Precedência`,level:2}]};function d(e){let t={a:`a`,code:`code`,h2:`h2`,li:`li`,p:`p`,pre:`pre`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,ul:`ul`,...n(),...e.components};return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)(t.p,{children:[`Os padrões trocam o que a peça usa quando o uso não diz, sem tocar em cada uso. Para ver cada camada da customização mudando a mesma tela, leia `,(0,s.jsx)(t.a,{href:`/conceitos/customizacao`,children:`Customização`}),`.`]}),`
`,(0,s.jsxs)(t.table,{children:[(0,s.jsx)(t.thead,{children:(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.th,{children:`Onde`}),(0,s.jsx)(t.th,{children:`Alcance`})]})}),(0,s.jsxs)(t.tbody,{children:[(0,s.jsxs)(t.tr,{children:[(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`defaults`}),` do `,(0,s.jsx)(t.code,{children:`KitProvider`})]}),(0,s.jsx)(t.td,{children:`o app inteiro`})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`<KitDefaults value={…}>`})}),(0,s.jsx)(t.td,{children:`uma subárvore`})]})]})]}),`
`,(0,s.jsx)(t.h2,{id:`o-formato`,children:`O formato`}),`
`,(0,s.jsxs)(t.p,{children:[`O objeto tem o tipo `,(0,s.jsx)(t.code,{children:`KitDefaults`}),`, com duas espécies de chave:`]}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:(0,s.jsx)(t.code,{children:`global`})}),`: o vocabulário comum (`,(0,s.jsx)(t.code,{children:`variant`}),`, `,(0,s.jsx)(t.code,{children:`density`}),`, `,(0,s.jsx)(t.code,{children:`rounded`}),`), para toda peça que o aceita.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`O nome da peça`}),` (`,(0,s.jsx)(t.code,{children:`Button`}),`, `,(0,s.jsx)(t.code,{children:`Card`}),`, `,(0,s.jsx)(t.code,{children:`Field`}),`…): as props dela que aceitam padrão, o `,(0,s.jsx)(t.code,{children:`hide`}),` (nas peças visíveis), o `,(0,s.jsx)(t.code,{children:`className`}),`, as `,(0,s.jsx)(t.code,{children:`classNames`}),` e os `,(0,s.jsx)(t.code,{children:`slots`}),`. `,(0,s.jsx)(t.code,{children:`Field`}),` vale para a moldura dos campos de texto, área de texto, número, moeda, código, select, autocomplete, data e segredo; as partes próprias de um campo vão na chave dele (`,(0,s.jsx)(t.code,{children:`SelectField`}),`, `,(0,s.jsx)(t.code,{children:`FileField`}),`).`]}),`
`]}),`
`,(0,s.jsxs)(t.p,{children:[`Chave, prop ou valor desconhecido não compila. A lista completa de cada peça está no tipo `,(0,s.jsx)(t.code,{children:`KitComponentDefaults`}),`.`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`// Fora do componente: o mesmo objeto a cada render.
const stockArea: KitDefaults = {
  // O vocabulário comum, para toda peça da área que o aceita.
  global: { density: "compact" },
  // A moldura de todos os campos: fundo tingido e marca nos obrigatórios.
  Field: { variant: "filled", requiredMark: "required" },
  Button: { variant: "tonal" },
};
`})}),`
`,(0,s.jsx)(o,{title:`Área do estoque`,example:r(`padroes-globais-area-do-estoque`,{"area-do-estoque.tsx":c}),id:`área-do-estoque`}),`
`,(0,s.jsxs)(t.p,{children:[`Passe um objeto estável (constante fora do componente ou `,(0,s.jsx)(t.code,{children:`useMemo`}),`): um objeto novo a cada render redesenha toda peça da subárvore que lê padrões. Os `,(0,s.jsx)(t.code,{children:`defaults`}),` do `,(0,s.jsx)(t.code,{children:`KitProvider`}),` podem ir inline, desde que não tragam função.`]}),`
`,(0,s.jsx)(t.h2,{id:`por-breakpoint`,children:`Por breakpoint`}),`
`,(0,s.jsxs)(t.p,{children:[`Os padrões aceitam o mesmo formato das props: `,(0,s.jsx)(t.code,{children:`T | { base, sm, md, lg, xl, mobile }`}),`. Um objeto substitui o padrão de fora por inteiro; só `,(0,s.jsx)(t.code,{children:`{ mobile: v }`}),` compõe com ele: vale `,(0,s.jsx)(t.code,{children:`v`}),` no celular e, acima, o que já valia. O exemplo abre no celular; troque a largura na barra para ver os botões voltarem ao `,(0,s.jsx)(t.code,{children:`sm`}),` do app.`]}),`
`,(0,s.jsx)(o,{title:`Botões grandes no celular`,example:r(`padroes-globais-celular`,{"celular.tsx":l},{layout:`app`,width:`mobile`,height:`content`}),id:`botões-grandes-no-celular`}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`// O app inteiro: botões pequenos e tonais.
const appDefaults: KitDefaults = { Button: { size: "sm", variant: "tonal" } };

// A tela do entregador: no celular, botões grandes para o toque. \`{ mobile: v }\`
// compõe com o padrão em vigor: acima do celular continua valendo o \`sm\` do app.
const driverDefaults: KitDefaults = { Button: { size: { mobile: "lg" } } };
`})}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`mobile`}),` segue sempre a tela do aparelho (abaixo do `,(0,s.jsx)(t.code,{children:`display.mobileBreakpoint`}),` do `,(0,s.jsx)(t.code,{children:`KitProvider`}),`, padrão `,(0,s.jsx)(t.code,{children:`md`}),`); `,(0,s.jsx)(t.code,{children:`sm`}),` a `,(0,s.jsx)(t.code,{children:`xl`}),` seguem o contêiner quando a peça está num painel do `,(0,s.jsx)(t.code,{children:`SplitLayout`}),`, numa `,(0,s.jsx)(t.code,{children:`Drawer`}),` ou num cartão com `,(0,s.jsx)(t.code,{children:`breakpointsOf="container"`}),`.`]}),`
`,(0,s.jsx)(t.h2,{id:`tempos`,children:`Tempos`}),`
`,(0,s.jsxs)(t.p,{children:[`A chave `,(0,s.jsx)(t.code,{children:`Timing`}),` não é de uma peça: guarda os tempos que a pessoa percebe, para o app inteiro ou um trecho.`]}),`
`,(0,s.jsxs)(t.table,{children:[(0,s.jsx)(t.thead,{children:(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.th,{children:`Chave`}),(0,s.jsx)(t.th,{children:`Padrão`}),(0,s.jsx)(t.th,{children:`Onde vale`})]})}),(0,s.jsxs)(t.tbody,{children:[(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`debounce`})}),(0,s.jsx)(t.td,{children:`300 ms`}),(0,s.jsxs)(t.td,{children:[`a pausa na digitação: `,(0,s.jsx)(t.code,{children:`useDebouncedValue`}),` e `,(0,s.jsx)(t.code,{children:`useDebouncedCallback`}),` sem `,(0,s.jsx)(t.code,{children:`delay`}),`, a busca do `,(0,s.jsx)(t.code,{children:`SearchField`}),` e do `,(0,s.jsx)(t.code,{children:`Autocomplete`}),`, o filtro de texto da `,(0,s.jsx)(t.code,{children:`DataTable`})]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`success`})}),(0,s.jsx)(t.td,{children:`2000 ms`}),(0,s.jsxs)(t.td,{children:[`quanto o "feito" fica à vista: o sucesso do `,(0,s.jsx)(t.code,{children:`Button`}),` e do envio do `,(0,s.jsx)(t.code,{children:`FormBuilder`}),`, o `,(0,s.jsx)(t.code,{children:`copied`}),` do `,(0,s.jsx)(t.code,{children:`useCopy`}),` e o "Copiado" do `,(0,s.jsx)(t.code,{children:`CodeBlock`})]})]})]})]}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`defaults={{ Timing: { debounce: 500 } }}`}),` deixa toda busca do app mais paciente; o `,(0,s.jsx)(t.code,{children:`debounce`}),` da instância (ou da chave `,(0,s.jsx)(t.code,{children:`SearchField`}),`) ainda vence. O atraso da dica fica na chave `,(0,s.jsx)(t.code,{children:`Tooltip`}),` (`,(0,s.jsx)(t.code,{children:`delay`}),`), que o `,(0,s.jsx)(t.code,{children:`TruncatedText`}),` também segue.`]}),`
`,(0,s.jsx)(t.h2,{id:`vibração`,children:`Vibração`}),`
`,(0,s.jsxs)(t.p,{children:[`A chave `,(0,s.jsx)(t.code,{children:`Haptics`}),` guarda a vibração do `,(0,s.jsx)(t.code,{children:`useHaptic`}),` e do `,(0,s.jsx)(t.code,{children:`feedback.haptic`}),` do `,(0,s.jsx)(t.code,{children:`Button`}),`.`]}),`
`,(0,s.jsxs)(t.table,{children:[(0,s.jsx)(t.thead,{children:(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.th,{children:`Chave`}),(0,s.jsx)(t.th,{children:`Padrão`}),(0,s.jsx)(t.th,{children:`Onde vale`})]})}),(0,s.jsxs)(t.tbody,{children:[(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`enabled`})}),(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`true`})}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`false`}),` desliga a vibração da subárvore (uma preferência do app); o movimento reduzido não a desliga`]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`patterns`})}),(0,s.jsx)(t.td,{children:`—`}),(0,s.jsxs)(t.td,{children:[`nomes de vibração: trocam um nome do kit (`,(0,s.jsx)(t.code,{children:`tap`}),`, `,(0,s.jsx)(t.code,{children:`double`}),`, `,(0,s.jsx)(t.code,{children:`triple`}),`, `,(0,s.jsx)(t.code,{children:`long`}),`) ou acrescentam outros, no formato da Vibration API`]})]})]})]}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`defaults={{ Haptics: { patterns: { tap: 25, heart: [10, 30, 60] } } }}`}),` deixa o toque mais forte e cria o nome `,(0,s.jsx)(t.code,{children:`heart`}),` para o app inteiro. Os nomes somam entre os níveis: um `,(0,s.jsx)(t.code,{children:`KitDefaults`}),` de dentro troca só os nomes que diz.`]}),`
`,(0,s.jsx)(t.h2,{id:`precedência`,children:`Precedência`}),`
`,(0,s.jsxs)(t.table,{children:[(0,s.jsx)(t.thead,{children:(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.th,{children:`Tipo`}),(0,s.jsx)(t.th,{children:`Como os níveis se juntam`})]})}),(0,s.jsxs)(t.tbody,{children:[(0,s.jsxs)(t.tr,{children:[(0,s.jsxs)(t.td,{children:[`props de valor e `,(0,s.jsx)(t.code,{children:`slots`})]}),(0,s.jsxs)(t.td,{children:[`substituem: vence a prop do uso, depois o `,(0,s.jsx)(t.code,{children:`KitDefaults`}),` mais interno, os de fora, o `,(0,s.jsx)(t.code,{children:`KitProvider`}),` e a peça`]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`className`}),` e `,(0,s.jsx)(t.code,{children:`classNames`})]}),(0,s.jsxs)(t.td,{children:[`somam: do `,(0,s.jsx)(t.code,{children:`KitProvider`}),` para dentro e, por último, o uso; no conflito, vence a mais interna`]})]})]})]}),`
`,(0,s.jsxs)(t.p,{children:[`Em cada nível, a chave da peça vence a `,(0,s.jsx)(t.code,{children:`global`}),`. `,(0,s.jsx)(t.code,{children:`undefined`}),` conta como não passado; num slot, `,(0,s.jsx)(t.code,{children:`null`}),` é "sem conteúdo" e vence.`]}),`
`,(0,s.jsxs)(a,{children:[(0,s.jsxs)(i,{children:[`Provider aninhado ou `,(0,s.jsx)(t.code,{children:`KitDefaults`})]}),(0,s.jsxs)(t.p,{children:[`Um `,(0,s.jsx)(t.code,{children:`KitProvider`}),` dentro de outro não recomeça os padrões: os `,(0,s.jsx)(t.code,{children:`defaults`}),` dele entram como mais um nível, por dentro dos `,(0,s.jsx)(t.code,{children:`KitDefaults`}),` de fora. Para mudar padrões num trecho, use `,(0,s.jsx)(t.code,{children:`KitDefaults`}),`; o provider aninhado serve para trocar o locale, as mensagens ou os ícones de um trecho.`]})]})]})}var f=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,s.jsx)(t,{...e,children:(0,s.jsx)(d,{...e})}):d(e)});export{f as default,u as handle};