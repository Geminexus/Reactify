# Configuração

A marca, o raio, a fonte, a escala e a densidade do app num objeto tipado, a troca ao vivo, as preferências da pessoa e a primeira pintura sem piscar, também sob CSP.

A configuração do kit mora num objeto, criado por `createKit` e passado ao `KitProvider`. Ela junta o visual (marca, acento, raio, fonte, escala, densidade) e o que o provider já aceita (idioma, moeda, textos, ícones, padrões). O CSS cru (`:root { --brand }`) continua valendo como porta avançada.

## Criar a configuração

```tsx
// No bootstrap do app, uma vez: o que ele gravou vence o padrão.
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
```

`createKit` confere os valores em dev: cor que o navegador recusa, escala fora de 0,5 a 2, raio fora das opções ou breakpoint desconhecido geram `console.error` com a correção, e o valor inválido cai no padrão. A prop solta do `KitProvider` vence a mesma chave do `kit`; `linkRenderer` e `currentPath` seguem props, porque mudam a cada rota.

| Chave         | O que muda                                                           |
| ------------- | -------------------------------------------------------------------- |
| `brand`       | A cor da marca; a primária, o contorno e o foco derivam dela.        |
| `brandAccent` | A cor de acento.                                                     |
| `radius`      | `none`, `sm`, `md`, `lg` ou `full`: multiplica todos os raios.       |
| `font`        | `sans`, `mono` e `display`.                                          |
| `scale`       | O tamanho da UI: um número ou um valor por breakpoint.               |
| `density`     | `default`, `comfortable` ou `compact`, também por breakpoint.        |
| `preferences` | Onde gravar as escolhas da pessoa e os padrões de quem não escolheu. |

Só o provider da raiz aplica as chaves visuais; um `KitProvider` aninhado com elas avisa e as ignora.

## Preferências da pessoa

Tema, tamanho da interface e densidade são escolhas da pessoa: ficam gravadas no navegador e valem na primeira pintura. `useKitPreferences()` lê e troca. O tamanho **multiplica** a escala do app, sem apagá-la: `small` 0,9, `default` 1, `large` 1,125 e `x-large` 1,25.

```tsx
const { preferences, setPreference, resetPreferences } = useKitPreferences();
```

### Tema, tamanho e densidade

```tsx title="preferencias.tsx"
import {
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

/** Um grupo de preferência com o nome visível em cima (o `label` do toggle é o nome acessível). */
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

function Preferencias() {
  const { preferences, setPreference, resetPreferences } = useKitPreferences();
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
          <ButtonToggle
            label="Tamanho"
            mandatory
            items={sizes}
            value={[preferences.size ?? "default"]}
            onValueChange={([next]) => next && setPreference("size", next as KitSize)}
          />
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
```

```tsx title="pedido-card.tsx"
import { Button, Card, Chip, TextField } from "@geminexus/reactify";

/** O cartão que as telas da página usam para mostrar o efeito de cada escolha. */
export function PedidoCard({ cliente = "Padaria Trigo Fino" }: { cliente?: string }) {
  return (
    <Card
      headingLevel={3}
      title="Pedido #4820"
      subtitle={`${cliente} · 12 itens`}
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
```

Dentro do quadro do exemplo o tema segue o do site e não é gravado; o tamanho e a densidade escolhidos ali ficam gravados no navegador e valem para o site de docs inteiro ("Voltar ao padrão" desfaz). Num app, as três escolhas ficam gravadas. A escolha fica no `localStorage`, nas chaves `kit-theme`, `kit-size` e `kit-density` (o prefixo é o `storageKey` de `preferences`, padrão `kit`; quem já gravou o tema continua com ele). `storageKey: null` não grava nada. Para guardar no servidor, passe `preferences.value` e `preferences.onChange` com `storageKey: null`. `resetPreferences()` volta aos padrões e apaga as chaves.

Quem vence a densidade

Da mais forte à mais fraca:

1. a prop `density` escrita na peça;
2. os `KitDefaults` da subárvore;
3. a preferência da pessoa;
4. a `density` do `createKit` e o `defaults.global.density` do provider.

As duas últimas chegam às peças só por CSS, pelo `data-density` e pelo `data-kit-density` do `<html>`, e por isso não piscam. Sem prop nem `KitDefaults`, seguem a densidade da subárvore os campos com moldura, `Card`, `List`, `ListItem`, `DataTable`, `Chip`, `ChipGroup`, `Alert`, `Pagination`, `ButtonToggle`, o `Skeleton` de tabela, as abas, os itens de navegação, de menu e da paleta e as opções do `SelectField` e do `AutocompleteField`. A `List` em linhas segue a escala da célula da `DataTable` (8, 12 e 16px): sem densidade nenhuma, fica no `default`, igual a escolher "Padrão". Veja [Espaçamento](https://geminexus.github.io/Reactify/estilos/espacamento.md#densidade).

## Trocar a configuração com o app rodando

`useKitConfig()` devolve a config em vigor e `updateConfig`, que mescla o patch por chave. A troca vai direto ao `<html>`, sem recarregar e sem `nonce`: a marca de um cliente que chega da API depois do login, por exemplo.

```tsx
updateConfig({ brand: item.brand, radius: "lg" });
```

### Marca do cliente

```tsx title="marca-do-cliente.tsx"
import { Button, useKitConfig } from "@geminexus/reactify";

import { PedidoCard } from "./pedido-card";

const customers = [
  { name: "Padaria Trigo Fino", brand: "#b45309" },
  { name: "Mercado Boa Safra", brand: "#15803d" },
  { name: "Ótica Lente Clara", brand: "#7c3aed" },
];

function MarcaDoCliente() {
  const { config, updateConfig, resetConfig } = useKitConfig();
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
              updateConfig({ brand: item.brand, radius: "lg" });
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
```

```tsx title="pedido-card.tsx"
import { Button, Card, Chip, TextField } from "@geminexus/reactify";

/** O cartão que as telas da página usam para mostrar o efeito de cada escolha. */
export function PedidoCard({ cliente = "Padaria Trigo Fino" }: { cliente?: string }) {
  return (
    <Card
      headingLevel={3}
      title="Pedido #4820"
      subtitle={`${cliente} · 12 itens`}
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
```

`updateConfig` aceita todas as chaves do `createKit`. A troca de uma chave vale até o valor-base efetivo dela mudar (a prop solta ou, sem prop, o `kit`); `undefined` no patch remove a troca da chave, e `resetConfig()` descarta todas.

### Guardar a configuração do app

O kit não grava a configuração do app: quem quer lembrar a marca do último cliente grava no próprio armazenamento. No bootstrap, o app lê o que gravou e passa ao `createKit`; o `onConfigChange` avisa cada troca, com a config resultante e as chaves trocadas. A config vem inteira, com os elementos React de `icons` e as funções: grave só as chaves visuais (`brand`, `brandAccent`, `radius`, `font`, `scale`, `density`).

```tsx
// O `onConfigChange` recebe a config inteira (com `icons`, `messages`, funções):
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
```

Numa SPA isso não pisca: o provider escreve as variáveis antes da primeira pintura do React. Com HTML vindo do servidor, passe os mesmos valores ao script de inicialização (próxima seção).

## Escala

`scale` é um multiplicador, sem mexer no `font-size` do `html`: a fonte escolhida no navegador vale e os breakpoints não se movem. Ele escala `--spacing` (todo `p-*`, `gap-*` e `size-*`, **também no código do app**), os textos, as alturas de densidade e os raios. Não escala breakpoints, larguras máximas, bordas de 1px nem o contorno de foco.

O padrão é `{ mobile: 1.0667 }`: abaixo do breakpoint do celular a UI fica cerca de 6,7% maior (o texto de 15px vira 16px). Para manter o tamanho anterior, `scale: 1`. Troque a escala no exemplo e mude a largura do quadro para ver o efeito.

```tsx
onValueChange={([next]) => next && updateConfig({ scale: { mobile: Number(next) } })}
```

### Escala no celular

```tsx title="escala.tsx"
import { ButtonToggle, Chip, useDisplay, useKitConfig } from "@geminexus/reactify";
import { useEffect, useRef, useState } from "react";

import { PedidoCard } from "./pedido-card";

const steps = [
  { value: "1", label: "Sem aumento (1)" },
  { value: "1.0667", label: "Padrão (1,0667)" },
  { value: "1.125", label: "Maior (1,125)" },
];

function Escala() {
  const { config, updateConfig } = useKitConfig();
  const display = useDisplay();
  const paragraph = useRef<HTMLParagraphElement>(null);
  const [fontSize, setFontSize] = useState<number | null>(null);
  // Sem `scale` na config, vale o padrão do kit (`{ mobile: 1.0667 }`).
  const { scale = { mobile: 1.0667 } } = config;
  const mobileScale = typeof scale === "number" ? scale : (scale.mobile ?? 1);

  // Mede o texto depois que o provider escreve a variável no `<html>`.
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
        onValueChange={([next]) => next && updateConfig({ scale: { mobile: Number(next) } })}
      />
      <p ref={paragraph} className="m-0 text-body">
        Breakpoint <Chip variant="tonal">{display.name}</Chip> · texto do corpo em{" "}
        <span className="font-semibold tabular-nums">
          {fontSize === null ? "…" : `${Number(fontSize.toFixed(2))}px`}
        </span>
      </p>
      <PedidoCard />
    </div>
  );
}
```

```tsx title="pedido-card.tsx"
import { Button, Card, Chip, TextField } from "@geminexus/reactify";

/** O cartão que as telas da página usam para mostrar o efeito de cada escolha. */
export function PedidoCard({ cliente = "Padaria Trigo Fino" }: { cliente?: string }) {
  return (
    <Card
      headingLevel={3}
      title="Pedido #4820"
      subtitle={`${cliente} · 12 itens`}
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
```

## Primeira pintura sem piscar

O provider aplica tudo quando o React monta; até lá, a página pinta no padrão. Para sair já no tema, no tamanho, na densidade e na marca certos, ponha o script de inicialização no `<head>`, antes do CSS. Ele lê as preferências gravadas e aplica a config visual que receber. Três formas, todas do pacote:

**1. `kitScript(options)`**, uma string para `<script>` inline (o `themeScript()` segue funcionando e vira um caso dele):

```tsx
import { kitScript } from "@geminexus/reactify";

<script dangerouslySetInnerHTML={{ __html: kitScript({ config: kit }) }} />;
```

**2. `<KitScript />`**, o mesmo como componente, com o `nonce` da CSP:

```tsx
import { KitScript } from "@geminexus/reactify";

<head>
  <KitScript nonce={nonce} config={kit} />
</head>;
```

**3. O arquivo `kit-init.js`**, para a CSP `script-src 'self'` sem `nonce`. É um script clássico que lê as opções dos `data-*` da própria tag:

```html
<script
  src="/kit-init.js"
  data-storage-key="kit"
  data-default-size="default"
  data-config='{"brand":"#b45309","radius":"md"}'
></script>
```

No Vite, importe a URL com `import kitInitUrl from "@geminexus/reactify/kit-init.js?url"`; no Next, copie o arquivo de `node_modules/@geminexus/reactify/dist/kit-init.js` para `public/`. Valor inválido nos `data-*` é descartado em silêncio.

`config` aceita a config do app inteira (`createKit`), mas só a parte visual vai ao script, junto da chave, dos padrões e do breakpoint do celular derivados de `preferences` e `display`; as opções explícitas (`storageKey`, `defaultTheme`, `defaultSize`, `defaultDensity`, `themeStorageKey`, `mobileBreakpoint`) vencem. Marque o `<html>` com `suppressHydrationWarning`: o script muda o elemento antes de o React hidratar.

## Cuidados

- **`--spacing` é redefinido.** O código do app que usa `p-4` ou `gap-2` cresce junto com a UI (é o desejado); layout do app medido em `px` fixo não acompanha.
- **O estilo inline do `<html>` vence o `:root` do app.** Quem usa `createKit` para a marca não precisa mais do `--brand` no CSS; misturar os dois caminhos faz o `createKit` ganhar.
- **O que o app escreveu no `<html>` é preservado.** Um `style="--brand: …"` vindo do servidor ou um `data-density` posto pela página continuam lá enquanto a config do kit não tiver a chave; com a chave, a config vence e, quando a chave sai (ou o provider desmonta), o valor do app volta. O que o script da primeira pintura escreveu e a config do cliente não tem sai.
- **Um `KitProvider` raiz por documento.** Dois provedores raiz ao mesmo tempo (dois `createRoot`, micro-frontends) avisam no console em desenvolvimento: só o último montado vale no `<html>`, e desmontá-lo devolve o do anterior. Aninhe os provedores ou use `ThemeScope` para uma subárvore com outra marca.
- **`x-large` no celular** soma 1,25 à escala do app (cerca de 1,33 com o padrão): confira as peças densas, como tabelas e barras de ação, em 390px.
