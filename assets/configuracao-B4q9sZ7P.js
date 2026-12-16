import{a as e}from"./components--d_m6tBD.js";import{On as t}from"./base-ui-BfAuwm1M.js";import{n}from"./lib-BE_3nj9W.js";import{r}from"./define-CIHRzsRu.js";import{n as i,t as a}from"./details-DEyVBJfZ.js";import{t as o}from"./doc-example-C7tFWDyI.js";var s=t(),c=`import { Button, useKitConfig } from "@geminexus/reactify";

import { PedidoCard } from "./pedido-card";

const customers = [
  { name: "Padaria Trigo Fino", brand: "#b45309" },
  { name: "Mercado Boa Safra", brand: "#15803d" },
  { name: "Ótica Lente Clara", brand: "#7c3aed" },
];

export default function MarcaDoCliente() {
  // #region update
  const { config, updateConfig, resetConfig } = useKitConfig();
  // #endregion
  // O cliente em vigor sai da marca da config: o reset volta a nenhum.
  const current = customers.find((item) => item.brand === config.brand);
  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {customers.map((item) => (
          <Button
            key={item.name}
            variant={item.name === current?.name ? "flat" : "outlined"}
            onClick={() => {
              // #region tenant
              updateConfig({ brand: item.brand, radius: "lg" });
              // #endregion
            }}
          >
            {item.name}
          </Button>
        ))}
        <Button variant="text" onClick={resetConfig}>
          Marca do kit
        </Button>
      </div>
      <PedidoCard cliente={current?.name ?? "Marca padrão do kit"} />
      <p className="m-0 text-meta text-muted-foreground">
        marca em vigor <code className="font-mono">{config.brand ?? "padrão do kit"}</code>
      </p>
    </div>
  );
}
`,l=`import { Button, Card, Chip, TextField } from "@geminexus/reactify";

/** O cartão que as telas da página usam para mostrar o efeito de cada escolha. */
export function PedidoCard({ cliente = "Padaria Trigo Fino" }: { cliente?: string }) {
  return (
    <Card
      headingLevel={3}
      title="Pedido #4820"
      subtitle={\`\${cliente} · 12 itens\`}
      actions={
        <Chip variant="tonal" color="progress">
          Em separação
        </Chip>
      }
    >
      <div className="flex flex-col gap-3">
        <TextField label="Observação da entrega" defaultValue="Portaria até as 18h" />
        <div className="flex flex-wrap items-center gap-2">
          <Button>Confirmar coleta</Button>
          <Button variant="outlined">Reagendar</Button>
        </div>
      </div>
    </Card>
  );
}
`,u=`import {
  Button,
  ButtonToggle,
  useKitPreferences,
  type KitDensity,
  type KitSize,
  type KitTheme,
} from "@geminexus/reactify";

import type { ReactNode } from "react";

import { PedidoCard } from "./pedido-card";

const themes: { value: KitTheme; label: string }[] = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
  { value: "system", label: "Sistema" },
];

const sizes: { value: KitSize; label: string }[] = [
  { value: "small", label: "Menor" },
  { value: "default", label: "Padrão" },
  { value: "large", label: "Maior" },
  { value: "x-large", label: "Muito maior" },
];

const densities: { value: KitDensity; label: string }[] = [
  { value: "comfortable", label: "Confortável" },
  { value: "default", label: "Padrão" },
  { value: "compact", label: "Compacta" },
];

/** Um grupo de preferência com o nome visível em cima (o \`label\` do toggle é o nome acessível). */
function Grupo({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 max-w-full flex-col gap-1">
      <span aria-hidden className="text-meta text-muted-foreground">
        {nome}
      </span>
      {children}
    </div>
  );
}

export default function Preferencias() {
  // #region preferences
  const { preferences, setPreference, resetPreferences } = useKitPreferences();
  // #endregion
  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <Grupo nome="Tema">
          <ButtonToggle
            label="Tema"
            mandatory
            items={themes}
            value={[preferences.theme]}
            onValueChange={([next]) => next && setPreference("theme", next as KitTheme)}
          />
        </Grupo>
        <Grupo nome="Tamanho">
          {/* #region size */}
          <ButtonToggle
            label="Tamanho"
            mandatory
            items={sizes}
            value={[preferences.size ?? "default"]}
            onValueChange={([next]) => next && setPreference("size", next as KitSize)}
          />
          {/* #endregion */}
        </Grupo>
        <Grupo nome="Densidade">
          <ButtonToggle
            label="Densidade"
            items={densities}
            value={preferences.density ? [preferences.density] : []}
            onValueChange={([next]) => next && setPreference("density", next as KitDensity)}
          />
        </Grupo>
        <Button variant="text" onClick={resetPreferences}>
          Voltar ao padrão
        </Button>
      </div>
      <PedidoCard />
    </div>
  );
}
`,d=`import { ButtonToggle, Chip, useDisplay, useKitConfig } from "@geminexus/reactify";
import { useEffect, useRef, useState } from "react";

import { PedidoCard } from "./pedido-card";

const steps = [
  { value: "1", label: "Sem aumento (1)" },
  { value: "1.0667", label: "Padrão (1,0667)" },
  { value: "1.125", label: "Maior (1,125)" },
];

export default function Escala() {
  const { config, updateConfig } = useKitConfig();
  const display = useDisplay();
  const paragraph = useRef<HTMLParagraphElement>(null);
  const [fontSize, setFontSize] = useState<number | null>(null);
  // Sem \`scale\` na config, vale o padrão do kit (\`{ mobile: 1.0667 }\`).
  const { scale = { mobile: 1.0667 } } = config;
  const mobileScale = typeof scale === "number" ? scale : (scale.mobile ?? 1);

  // Mede o texto depois que o provider escreve a variável no \`<html>\`.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (paragraph.current) {
        setFontSize(Number.parseFloat(getComputedStyle(paragraph.current).fontSize));
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [display.name, mobileScale]);

  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <ButtonToggle
        label="Escala no celular"
        mandatory
        items={steps}
        value={[String(mobileScale)]}
        // #region scale
        onValueChange={([next]) => next && updateConfig({ scale: { mobile: Number(next) } })}
        // #endregion
      />
      <p ref={paragraph} className="m-0 text-body">
        Breakpoint <Chip variant="tonal">{display.name}</Chip> · texto do corpo em{" "}
        <span className="font-semibold tabular-nums">
          {fontSize === null ? "…" : \`\${Number(fontSize.toFixed(2))}px\`}
        </span>
      </p>
      <PedidoCard />
    </div>
  );
}
`,f={toc:[{id:`criar-a-configuração`,title:`Criar a configuração`,level:2},{id:`preferências-da-pessoa`,title:`Preferências da pessoa`,level:2},{id:`tema-tamanho-e-densidade`,title:`Tema, tamanho e densidade`,level:3},{id:`trocar-a-configuração-com-o-app-rodando`,title:`Trocar a configuração com o app rodando`,level:2},{id:`marca-do-cliente`,title:`Marca do cliente`,level:3},{id:`guardar-a-configuração-do-app`,title:`Guardar a configuração do app`,level:3},{id:`escala`,title:`Escala`,level:2},{id:`escala-no-celular`,title:`Escala no celular`,level:3},{id:`primeira-pintura-sem-piscar`,title:`Primeira pintura sem piscar`,level:2},{id:`cuidados`,title:`Cuidados`,level:2}]};function p(e){let t={a:`a`,code:`code`,h2:`h2`,h3:`h3`,li:`li`,ol:`ol`,p:`p`,pre:`pre`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,ul:`ul`,...n(),...e.components};return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)(t.p,{children:[`A configuração do kit mora num objeto, criado por `,(0,s.jsx)(t.code,{children:`createKit`}),` e passado ao `,(0,s.jsx)(t.code,{children:`KitProvider`}),`. Ela junta o visual (marca, acento, raio, fonte, escala, densidade) e o que o provider já aceita (idioma, moeda, textos, ícones, padrões). O CSS cru (`,(0,s.jsx)(t.code,{children:`:root { --brand }`}),`) continua valendo como porta avançada.`]}),`
`,(0,s.jsx)(t.h2,{id:`criar-a-configuração`,children:`Criar a configuração`}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`// No bootstrap do app, uma vez: o que ele gravou vence o padrão.
const kit = createKit({
  ...base,
  brand: "#b45309",
  radius: "md",
  scale: { mobile: 1.0667 },
  preferences: {
    storageKey: "kit",
    defaults: { theme: "system" satisfies KitPreferences["theme"] },
  },
  ...readSaved(),
});
`})}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`createKit`}),` confere os valores em dev: cor que o navegador recusa, escala fora de 0,5 a 2, raio fora das opções ou breakpoint desconhecido geram `,(0,s.jsx)(t.code,{children:`console.error`}),` com a correção, e o valor inválido cai no padrão. A prop solta do `,(0,s.jsx)(t.code,{children:`KitProvider`}),` vence a mesma chave do `,(0,s.jsx)(t.code,{children:`kit`}),`; `,(0,s.jsx)(t.code,{children:`linkRenderer`}),` e `,(0,s.jsx)(t.code,{children:`currentPath`}),` seguem props, porque mudam a cada rota.`]}),`
`,(0,s.jsxs)(t.table,{children:[(0,s.jsx)(t.thead,{children:(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.th,{children:`Chave`}),(0,s.jsx)(t.th,{children:`O que muda`})]})}),(0,s.jsxs)(t.tbody,{children:[(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`brand`})}),(0,s.jsx)(t.td,{children:`A cor da marca; a primária, o contorno e o foco derivam dela.`})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`brandAccent`})}),(0,s.jsx)(t.td,{children:`A cor de acento.`})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`radius`})}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`none`}),`, `,(0,s.jsx)(t.code,{children:`sm`}),`, `,(0,s.jsx)(t.code,{children:`md`}),`, `,(0,s.jsx)(t.code,{children:`lg`}),` ou `,(0,s.jsx)(t.code,{children:`full`}),`: multiplica todos os raios.`]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`font`})}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`sans`}),`, `,(0,s.jsx)(t.code,{children:`mono`}),` e `,(0,s.jsx)(t.code,{children:`display`}),`.`]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`scale`})}),(0,s.jsx)(t.td,{children:`O tamanho da UI: um número ou um valor por breakpoint.`})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`density`})}),(0,s.jsxs)(t.td,{children:[(0,s.jsx)(t.code,{children:`default`}),`, `,(0,s.jsx)(t.code,{children:`comfortable`}),` ou `,(0,s.jsx)(t.code,{children:`compact`}),`, também por breakpoint.`]})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`preferences`})}),(0,s.jsx)(t.td,{children:`Onde gravar as escolhas da pessoa e os padrões de quem não escolheu.`})]})]})]}),`
`,(0,s.jsxs)(t.p,{children:[`Só o provider da raiz aplica as chaves visuais; um `,(0,s.jsx)(t.code,{children:`KitProvider`}),` aninhado com elas avisa e as ignora.`]}),`
`,(0,s.jsx)(t.h2,{id:`preferências-da-pessoa`,children:`Preferências da pessoa`}),`
`,(0,s.jsxs)(t.p,{children:[`Tema, tamanho da interface e densidade são escolhas da pessoa: ficam gravadas no navegador e valem na primeira pintura. `,(0,s.jsx)(t.code,{children:`useKitPreferences()`}),` lê e troca. O tamanho `,(0,s.jsx)(t.strong,{children:`multiplica`}),` a escala do app, sem apagá-la: `,(0,s.jsx)(t.code,{children:`small`}),` 0,9, `,(0,s.jsx)(t.code,{children:`default`}),` 1, `,(0,s.jsx)(t.code,{children:`large`}),` 1,125 e `,(0,s.jsx)(t.code,{children:`x-large`}),` 1,25.`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`const { preferences, setPreference, resetPreferences } = useKitPreferences();
`})}),`
`,(0,s.jsx)(o,{title:`Tema, tamanho e densidade`,example:r(`configuracao-preferencias`,{"preferencias.tsx":u,"pedido-card.tsx":l},{layout:`app`,height:`content`}),id:`tema-tamanho-e-densidade`}),`
`,(0,s.jsxs)(t.p,{children:[`Dentro do quadro do exemplo o tema segue o do site e não é gravado; o tamanho e a densidade escolhidos ali ficam gravados no navegador e valem para o site de docs inteiro ("Voltar ao padrão" desfaz). Num app, as três escolhas ficam gravadas. A escolha fica no `,(0,s.jsx)(t.code,{children:`localStorage`}),`, nas chaves `,(0,s.jsx)(t.code,{children:`kit-theme`}),`, `,(0,s.jsx)(t.code,{children:`kit-size`}),` e `,(0,s.jsx)(t.code,{children:`kit-density`}),` (o prefixo é o `,(0,s.jsx)(t.code,{children:`storageKey`}),` de `,(0,s.jsx)(t.code,{children:`preferences`}),`, padrão `,(0,s.jsx)(t.code,{children:`kit`}),`; quem já gravou o tema continua com ele). `,(0,s.jsx)(t.code,{children:`storageKey: null`}),` não grava nada. Para guardar no servidor, passe `,(0,s.jsx)(t.code,{children:`preferences.value`}),` e `,(0,s.jsx)(t.code,{children:`preferences.onChange`}),` com `,(0,s.jsx)(t.code,{children:`storageKey: null`}),`. `,(0,s.jsx)(t.code,{children:`resetPreferences()`}),` volta aos padrões e apaga as chaves.`]}),`
`,(0,s.jsxs)(a,{children:[(0,s.jsx)(i,{children:`Quem vence a densidade`}),(0,s.jsx)(t.p,{children:`Da mais forte à mais fraca:`}),(0,s.jsxs)(t.ol,{children:[`
`,(0,s.jsxs)(t.li,{children:[`a prop `,(0,s.jsx)(t.code,{children:`density`}),` escrita na peça;`]}),`
`,(0,s.jsxs)(t.li,{children:[`os `,(0,s.jsx)(t.code,{children:`KitDefaults`}),` da subárvore;`]}),`
`,(0,s.jsx)(t.li,{children:`a preferência da pessoa;`}),`
`,(0,s.jsxs)(t.li,{children:[`a `,(0,s.jsx)(t.code,{children:`density`}),` do `,(0,s.jsx)(t.code,{children:`createKit`}),` e o `,(0,s.jsx)(t.code,{children:`defaults.global.density`}),` do provider.`]}),`
`]}),(0,s.jsxs)(t.p,{children:[`As duas últimas chegam às peças só por CSS, pelo `,(0,s.jsx)(t.code,{children:`data-density`}),` e pelo `,(0,s.jsx)(t.code,{children:`data-kit-density`}),` do `,(0,s.jsx)(t.code,{children:`<html>`}),`, e por isso não piscam. Sem prop nem `,(0,s.jsx)(t.code,{children:`KitDefaults`}),`, seguem a densidade da subárvore os campos com moldura, `,(0,s.jsx)(t.code,{children:`Card`}),`, `,(0,s.jsx)(t.code,{children:`List`}),`, `,(0,s.jsx)(t.code,{children:`ListItem`}),`, `,(0,s.jsx)(t.code,{children:`DataTable`}),`, `,(0,s.jsx)(t.code,{children:`Chip`}),`, `,(0,s.jsx)(t.code,{children:`ChipGroup`}),`, `,(0,s.jsx)(t.code,{children:`Alert`}),`, `,(0,s.jsx)(t.code,{children:`Pagination`}),`, `,(0,s.jsx)(t.code,{children:`ButtonToggle`}),`, o `,(0,s.jsx)(t.code,{children:`Skeleton`}),` de tabela, as abas, os itens de navegação, de menu e da paleta e as opções do `,(0,s.jsx)(t.code,{children:`SelectField`}),` e do `,(0,s.jsx)(t.code,{children:`AutocompleteField`}),`. A `,(0,s.jsx)(t.code,{children:`List`}),` em linhas segue a escala da célula da `,(0,s.jsx)(t.code,{children:`DataTable`}),` (8, 12 e 16px): sem densidade nenhuma, fica no `,(0,s.jsx)(t.code,{children:`default`}),`, igual a escolher "Padrão". Veja `,(0,s.jsx)(t.a,{href:`/estilos/espacamento#densidade`,children:`Espaçamento`}),`.`]})]}),`
`,(0,s.jsx)(t.h2,{id:`trocar-a-configuração-com-o-app-rodando`,children:`Trocar a configuração com o app rodando`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`useKitConfig()`}),` devolve a config em vigor e `,(0,s.jsx)(t.code,{children:`updateConfig`}),`, que mescla o patch por chave. A troca vai direto ao `,(0,s.jsx)(t.code,{children:`<html>`}),`, sem recarregar e sem `,(0,s.jsx)(t.code,{children:`nonce`}),`: a marca de um cliente que chega da API depois do login, por exemplo.`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`updateConfig({ brand: item.brand, radius: "lg" });
`})}),`
`,(0,s.jsx)(o,{title:`Marca do cliente`,example:r(`configuracao-marca-do-cliente`,{"marca-do-cliente.tsx":c,"pedido-card.tsx":l},{layout:`app`,height:`content`}),id:`marca-do-cliente`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`updateConfig`}),` aceita todas as chaves do `,(0,s.jsx)(t.code,{children:`createKit`}),`. A troca de uma chave vale até o valor-base efetivo dela mudar (a prop solta ou, sem prop, o `,(0,s.jsx)(t.code,{children:`kit`}),`); `,(0,s.jsx)(t.code,{children:`undefined`}),` no patch remove a troca da chave, e `,(0,s.jsx)(t.code,{children:`resetConfig()`}),` descarta todas.`]}),`
`,(0,s.jsx)(t.h3,{id:`guardar-a-configuração-do-app`,children:`Guardar a configuração do app`}),`
`,(0,s.jsxs)(t.p,{children:[`O kit não grava a configuração do app: quem quer lembrar a marca do último cliente grava no próprio armazenamento. No bootstrap, o app lê o que gravou e passa ao `,(0,s.jsx)(t.code,{children:`createKit`}),`; o `,(0,s.jsx)(t.code,{children:`onConfigChange`}),` avisa cada troca, com a config resultante e as chaves trocadas. A config vem inteira, com os elementos React de `,(0,s.jsx)(t.code,{children:`icons`}),` e as funções: grave só as chaves visuais (`,(0,s.jsx)(t.code,{children:`brand`}),`, `,(0,s.jsx)(t.code,{children:`brandAccent`}),`, `,(0,s.jsx)(t.code,{children:`radius`}),`, `,(0,s.jsx)(t.code,{children:`font`}),`, `,(0,s.jsx)(t.code,{children:`scale`}),`, `,(0,s.jsx)(t.code,{children:`density`}),`).`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`// O \`onConfigChange\` recebe a config inteira (com \`icons\`, \`messages\`, funções):
// grave só as chaves visuais, que viram JSON sem perda.
function saveVisual({ brand, brandAccent, radius, font, scale, density }: KitConfig) {
  localStorage.setItem(
    "app-kit",
    JSON.stringify({ brand, brandAccent, radius, font, scale, density }),
  );
}

export function Root({ children }: { children: ReactNode }) {
  return (
    <KitProvider kit={kit} onConfigChange={saveVisual}>
      {children}
    </KitProvider>
  );
}
`})}),`
`,(0,s.jsx)(t.p,{children:`Numa SPA isso não pisca: o provider escreve as variáveis antes da primeira pintura do React. Com HTML vindo do servidor, passe os mesmos valores ao script de inicialização (próxima seção).`}),`
`,(0,s.jsx)(t.h2,{id:`escala`,children:`Escala`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`scale`}),` é um multiplicador, sem mexer no `,(0,s.jsx)(t.code,{children:`font-size`}),` do `,(0,s.jsx)(t.code,{children:`html`}),`: a fonte escolhida no navegador vale e os breakpoints não se movem. Ele escala `,(0,s.jsx)(t.code,{children:`--spacing`}),` (todo `,(0,s.jsx)(t.code,{children:`p-*`}),`, `,(0,s.jsx)(t.code,{children:`gap-*`}),` e `,(0,s.jsx)(t.code,{children:`size-*`}),`, `,(0,s.jsx)(t.strong,{children:`também no código do app`}),`), os textos, as alturas de densidade e os raios. Não escala breakpoints, larguras máximas, bordas de 1px nem o contorno de foco.`]}),`
`,(0,s.jsxs)(t.p,{children:[`O padrão é `,(0,s.jsx)(t.code,{children:`{ mobile: 1.0667 }`}),`: abaixo do breakpoint do celular a UI fica cerca de 6,7% maior (o texto de 15px vira 16px). Para manter o tamanho anterior, `,(0,s.jsx)(t.code,{children:`scale: 1`}),`. Troque a escala no exemplo e mude a largura do quadro para ver o efeito.`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`onValueChange={([next]) => next && updateConfig({ scale: { mobile: Number(next) } })}
`})}),`
`,(0,s.jsx)(o,{title:`Escala no celular`,example:r(`configuracao-escala`,{"escala.tsx":d,"pedido-card.tsx":l},{layout:`app`,width:`mobile`,height:`content`}),id:`escala-no-celular`}),`
`,(0,s.jsx)(t.h2,{id:`primeira-pintura-sem-piscar`,children:`Primeira pintura sem piscar`}),`
`,(0,s.jsxs)(t.p,{children:[`O provider aplica tudo quando o React monta; até lá, a página pinta no padrão. Para sair já no tema, no tamanho, na densidade e na marca certos, ponha o script de inicialização no `,(0,s.jsx)(t.code,{children:`<head>`}),`, antes do CSS. Ele lê as preferências gravadas e aplica a config visual que receber. Três formas, todas do pacote:`]}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsxs)(t.strong,{children:[`1. `,(0,s.jsx)(t.code,{children:`kitScript(options)`})]}),`, uma string para `,(0,s.jsx)(t.code,{children:`<script>`}),` inline (o `,(0,s.jsx)(t.code,{children:`themeScript()`}),` segue funcionando e vira um caso dele):`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`import { kitScript } from "@geminexus/reactify";

<script dangerouslySetInnerHTML={{ __html: kitScript({ config: kit }) }} />;
`})}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsxs)(t.strong,{children:[`2. `,(0,s.jsx)(t.code,{children:`<KitScript />`})]}),`, o mesmo como componente, com o `,(0,s.jsx)(t.code,{children:`nonce`}),` da CSP:`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`import { KitScript } from "@geminexus/reactify";

<head>
  <KitScript nonce={nonce} config={kit} />
</head>;
`})}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsxs)(t.strong,{children:[`3. O arquivo `,(0,s.jsx)(t.code,{children:`kit-init.js`})]}),`, para a CSP `,(0,s.jsx)(t.code,{children:`script-src 'self'`}),` sem `,(0,s.jsx)(t.code,{children:`nonce`}),`. É um script clássico que lê as opções dos `,(0,s.jsx)(t.code,{children:`data-*`}),` da própria tag:`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-html`,children:`<script
  src="/kit-init.js"
  data-storage-key="kit"
  data-default-size="default"
  data-config='{"brand":"#b45309","radius":"md"}'
><\/script>
`})}),`
`,(0,s.jsxs)(t.p,{children:[`No Vite, importe a URL com `,(0,s.jsx)(t.code,{children:`import kitInitUrl from "@geminexus/reactify/kit-init.js?url"`}),`; no Next, copie o arquivo de `,(0,s.jsx)(t.code,{children:`node_modules/@geminexus/reactify/dist/kit-init.js`}),` para `,(0,s.jsx)(t.code,{children:`public/`}),`. Valor inválido nos `,(0,s.jsx)(t.code,{children:`data-*`}),` é descartado em silêncio.`]}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`config`}),` aceita a config do app inteira (`,(0,s.jsx)(t.code,{children:`createKit`}),`), mas só a parte visual vai ao script, junto da chave, dos padrões e do breakpoint do celular derivados de `,(0,s.jsx)(t.code,{children:`preferences`}),` e `,(0,s.jsx)(t.code,{children:`display`}),`; as opções explícitas (`,(0,s.jsx)(t.code,{children:`storageKey`}),`, `,(0,s.jsx)(t.code,{children:`defaultTheme`}),`, `,(0,s.jsx)(t.code,{children:`defaultSize`}),`, `,(0,s.jsx)(t.code,{children:`defaultDensity`}),`, `,(0,s.jsx)(t.code,{children:`themeStorageKey`}),`, `,(0,s.jsx)(t.code,{children:`mobileBreakpoint`}),`) vencem. Marque o `,(0,s.jsx)(t.code,{children:`<html>`}),` com `,(0,s.jsx)(t.code,{children:`suppressHydrationWarning`}),`: o script muda o elemento antes de o React hidratar.`]}),`
`,(0,s.jsx)(t.h2,{id:`cuidados`,children:`Cuidados`}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsxs)(t.strong,{children:[(0,s.jsx)(t.code,{children:`--spacing`}),` é redefinido.`]}),` O código do app que usa `,(0,s.jsx)(t.code,{children:`p-4`}),` ou `,(0,s.jsx)(t.code,{children:`gap-2`}),` cresce junto com a UI (é o desejado); layout do app medido em `,(0,s.jsx)(t.code,{children:`px`}),` fixo não acompanha.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsxs)(t.strong,{children:[`O estilo inline do `,(0,s.jsx)(t.code,{children:`<html>`}),` vence o `,(0,s.jsx)(t.code,{children:`:root`}),` do app.`]}),` Quem usa `,(0,s.jsx)(t.code,{children:`createKit`}),` para a marca não precisa mais do `,(0,s.jsx)(t.code,{children:`--brand`}),` no CSS; misturar os dois caminhos faz o `,(0,s.jsx)(t.code,{children:`createKit`}),` ganhar.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsxs)(t.strong,{children:[`O que o app escreveu no `,(0,s.jsx)(t.code,{children:`<html>`}),` é preservado.`]}),` Um `,(0,s.jsx)(t.code,{children:`style="--brand: …"`}),` vindo do servidor ou um `,(0,s.jsx)(t.code,{children:`data-density`}),` posto pela página continuam lá enquanto a config do kit não tiver a chave; com a chave, a config vence e, quando a chave sai (ou o provider desmonta), o valor do app volta. O que o script da primeira pintura escreveu e a config do cliente não tem sai.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsxs)(t.strong,{children:[`Um `,(0,s.jsx)(t.code,{children:`KitProvider`}),` raiz por documento.`]}),` Dois provedores raiz ao mesmo tempo (dois `,(0,s.jsx)(t.code,{children:`createRoot`}),`, micro-frontends) avisam no console em desenvolvimento: só o último montado vale no `,(0,s.jsx)(t.code,{children:`<html>`}),`, e desmontá-lo devolve o do anterior. Aninhe os provedores ou use `,(0,s.jsx)(t.code,{children:`ThemeScope`}),` para uma subárvore com outra marca.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsxs)(t.strong,{children:[(0,s.jsx)(t.code,{children:`x-large`}),` no celular`]}),` soma 1,25 à escala do app (cerca de 1,33 com o padrão): confira as peças densas, como tabelas e barras de ação, em 390px.`]}),`
`]})]})}var m=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,s.jsx)(t,{...e,children:(0,s.jsx)(p,{...e})}):p(e)});export{m as default,f as handle};