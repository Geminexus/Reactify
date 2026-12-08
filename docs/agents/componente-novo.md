# Componente novo e padrão de story

Guia sob demanda do `AGENTS.md` da raiz: leia ao criar ou mudar um
componente ou uma story. Os padrões do kit, as regras de API e a fronteira
pública do `AGENTS.md` valem junto.

## Como adicionar um componente

1. Crie `src/components/<seção>/<nome>/<nome>.tsx` e, na bancada,
   `apps/storybook/stories/<seção>/<nome>.stories.tsx`. A seção segue a
   lateral da bancada; se a peça é só um bloco de construção, vai em `primitives/` (e a
   página na família de primitivos do site, `content/pt-BR/primitivos/`). Desenhe a API pelas [Regras de API](../../AGENTS.md#regras-de-api-toda-peça-nova-ou-mudada)
   antes de escrever o componente.
2. Componha sobre `src/primitives/` (a camada do kit sobre o shadcn; veja
   [Primitivos e a cópia do shadcn](#primitivos-e-a-cópia-do-shadcn)); vá
   direto ao `@base-ui/react` só quando não há primitivo equivalente. Imports
   só relativos e de pacotes npm.
3. Customização no formato único: `export const <nome>Parts = [...] as const`,
   o tipo `<Nome>Part = (typeof <nome>Parts)[number]` e
   `classNames?: ClassNames<<Nome>Part>`, cada parte com
   `cn(base, classNames?.<parte>)`. Ponha a chave em `KitComponentDefaults`
   (`lib/kit-defaults.tsx`) e leia as props por `useKitDefaults("<Nome>", props)`.
   A lista de partes entra em `partsByKey` (`apps/docs/app/api/parts.ts`, no
   site); chave nova sem linha ali não compila (o `make code:typecheck` checa
   o site). A página de API (`/api/<Nome>`) sai sozinha dos tipos e do TSDoc.
   Peça com estado (aberto, selecionado, ativo, carregando, desabilitado)
   emite `data-*` estáveis (booleano presente só quando verdadeiro; não
   renomeie o que o Base UI já emite), lista-os em
   `export const <nome>States = [...] as const satisfies readonly StateAttribute<<Nome>Part>[]`
   e declara o estado das classes (`ClassNames<<Nome>Part, <Nome>ClassState>`,
   com os nomes dos `data-*`): toda parte passa por `resolvePartClass` e a
   chave entra em `classStateComponents` (`lib/kit-defaults-classes.ts`).
   Prop de forma que aceita breakpoint (`Responsive<T>`) entra em
   `export const <nome>ResponsiveProps = [...] as const`, também ao lado de
   `<nome>Parts`, e o padrão dela vai no `pieceDefaults`. As duas listas
   alimentam a página de API.
4. Escreva a story em `apps/storybook/stories/<seção>/` pelo padrão abaixo,
   importando o kit por `@geminexus/reactify…`, com uma story `Customizado`
   que usa `classNames` em pelo menos duas partes. Exemplo e fixture que só a
   story usa (`*-examples.tsx`, `*.fixtures.tsx`) ficam ao lado dela.
5. Componente com lógica ganha `<nome>.test.tsx` ao lado, que testa
   comportamento por role e nome acessível. A story também roda como teste,
   mas não substitui o unitário.
6. Dê ao componente a categoria do site em `componentCategories`
   (`apps/docs/app/catalog/categories.ts`): peça pública sem categoria
   reprova o build do site. A página com guia e exemplos segue o
   [Site de docs](site-de-docs.md); sem ela, a peça aparece em "Todos os
   componentes" só com a API.
7. Rode `make check:fast` a cada edição; no fim, `make test:unit`, `make test:stories`,
   `make storybook:build` e `make docs:build`; e atualize a tabela do guia do
   consumidor e o `export *` da raiz (`src/index.ts`).

### Padrão de story

1. A story mora em `apps/storybook/stories/<seção>/<nome>.stories.tsx`. CSF 4:
   `preview.meta({ ... })` e `meta.story({ ... })`, sem `Meta`/`StoryObj`;
   `import preview from "../../.storybook/preview"`. O kit entra pelos caminhos
   públicos, como no app: `@geminexus/reactify/components/<...>`,
   `/primitives/<x>`, `/foundations/<...>`, `/lib/<setup>` e `/helpers` (a
   bancada os resolve no fonte, pelo `kitAlias` de `.storybook/kit-alias.ts`).
   Interno sem caminho público não entra na story: use o equivalente público
   ou teste-o no unitário do pacote (o lint da bancada barra o import). Arg
   que não é prop entra por `preview.type<{ args: { ... } }>().meta({ ... })`.
2. `title: "<Seção>/<Componente>"` e `component: X`.
3. `args` completos, com valores realistas, e `argTypes` para toda prop:
   `control` (`inline-radio` para união fechada, `object` para config, `false`
   para `render`), `description` em pt-BR, `table.defaultValue` quando houver
   padrão, callbacks como `{ action: "..." }` ou `fn()`.
4. `parameters.docs.description.component`: uma linha de propósito (o
   `docs show` a entrega às ferramentas). A bancada não gera página de docs:
   sem `docs.page` e sem os blocos "Quando usar", que moram no site. Peça com
   variantes visuais ganha uma story `Variantes` com o quadro de variantes e
   estados (modelo: `stories/actions/button.stories.tsx`). Story antiga que
   ainda traz os blocos perde-os quando for tocada.
5. A primeira story exportada é `Playground`, com todos os controles. Se uma
   combinação exige outra prop (`size="icon"` e `aria-label`), o `render` do
   Playground a deriva.
6. Exemplos como stories objeto: `name` em pt-BR com acento, export em ASCII
   (`SoIcone`), e `parameters.docs.description.story` de uma frase quando o
   exemplo ensina algo.
7. Cubra variantes, carregando, desabilitado (com o motivo), destrutivo com
   confirmação e celular (`globals: { viewport: { value: "celular", isRotated: false } }`);
   componente com dados cobre também vazio e erro. Ao enxugar stories, uma
   story com `play` só sai quando outro teste prova o mesmo comportamento:
   cite o unitário (arquivo e caso) no commit que a remove, ou num commit
   depois com o hash curto dele (`Cobre abc1234: lib/masks.test.ts`). O
   `make gate:plays` (dentro do `gate:full`) reprova a remoção sem citação.
8. Ícones do `lucide-react` com `aria-hidden`; rótulo com um verbo; dados
   fictícios, sem métrica inventada.
9. Callback dentro de objeto de config não sobrevive à edição pelo painel de
   controles (serializa em JSON). Props herdadas do Base UI ficam fora dos
   `argTypes`, ou entram com `control: false`.
10. O ID no Storybook vira ASCII na URL do iframe
    (`ações-button--só-ícone` vira `a%C3%A7%C3%B5es-button--so-icone`).

## Primitivos e a cópia do shadcn

O kit é o shadcn (estilo `base-vega`, sobre Base UI) com uma camada nossa por
cima, em três níveis:

```
src/vendor/shadcn/<x>.tsx       ← cópia gerada pelo `make primitives:sync`. Nunca se edita.
src/primitives/<x>.tsx          ← nossa camada: reexporta e ajusta. Pública (./primitives).
src/components/<seção>/<peça>/  ← peças do kit, com o vocabulário, sobre a nossa camada.
```

- **Quem decide o quê.** O shadcn decide a estrutura do HTML, a
  acessibilidade, o comportamento e o estilo de base. O kit decide a API
  pública (vocabulário), o visual (tokens, alturas de toque, movimento) e a
  integração (ícones, textos, portal). O `./primitives` entrega o shadcn **com**
  os ajustes do kit.
- **A escada.** Para mudar algo do shadcn, use o degrau mais baixo que
  resolve, na nossa camada:
  1. prop ou padrão que o Base UI ou o shadcn já expõem (`side`, `modal`);
  2. classe na raiz que recebe `className`:
     `export const Input = withClasses(ShadcnInput, "rounded-sm")`
     (`lib/with-classes.tsx`);
  3. montar com as partes menores, ou remontar a parte cuja mudança fica num
     elemento de dentro (o `ScrollArea`), e listá-la em `remounted` no
     registro;
  4. interceptar o evento (`onOpenChange(open, details)` com
     `details.cancel()`);
  5. primitivo próprio, fora do sync (`owned` no registro), quando divergir
     tanto que acompanhar o shadcn não compensa.
- **Formas da camada.** Parte sem ajuste: `export { X } from
"../vendor/shadcn/<x>"`. Parte com o TSDoc do kit:
  `/** … */ export const X = ShadcnX;`. Ajuste de classe: `withClasses`. O
  site (`apps/docs/scripts/build-api.mjs`) segue essas três formas até a
  cópia: props e padrões da página saem do código do shadcn, e o TSDoc sai da
  camada. Não repita na camada um padrão que a cópia já define.
- **O registro** (`src/primitives/registry.json`) marca cada primitivo:
  `converted` (cópia em `vendor`, com o hash), `legacy` (o arquivo editado de
  antes da cópia), `owned` (nosso a partir de um item do shadcn) ou `kit`
  (feito pelo kit, sem item no shadcn). Arquivo novo em `src/primitives/` entra
  no registro.
- **Guarda.** O `registry.test.ts` reprova cópia editada à mão, `converted` sem
  cópia, primitivo fora do registro e cópia órfã, com a mensagem do que
  fazer. Roda no `check:fast` (quando a mudança toca `src/vendor/shadcn/` ou
  `src/primitives/`), no `test:unit` e no gate.
- **Legado.** Antes de **editar** um primitivo `legacy`, converta-o
  (`make primitives:check NAME=<x>` mostra a diferença para o shadcn atual;
  depois `make primitives:sync NAMES=<x>` e a nossa camada pela escada). Só
  usar um legado, sem editá-lo, não obriga a converter.
- **Primitivo novo do shadcn** entra por `make primitives:sync NAMES=<x>`, já
  `converted`.
- **Atualizar o shadcn**: `make primitives:check` diz o que mudou e marca o
  que é `visual`. PR de sync com mudança `visual` leva capturas de antes e
  depois (`make docs:shots`) e só é mesclado com o sim explícito do dono. O
  roteiro passo a passo está na skill `shadcn-sync`.
- **Receita de estilo.** Peça do kit nova ou reescrita guarda o visual numa
  receita `cva` ao lado, `<peça>.styles.ts`, só com classes de token (uma
  receita por parte, alinhada às `classNames`); o componente junta o
  primitivo, a receita, os resolvedores do vocabulário (`surfaceProps`,
  `densityClass`, `roundedClass`) e o comportamento.
