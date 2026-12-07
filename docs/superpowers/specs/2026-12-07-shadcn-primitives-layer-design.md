# Camada de primitivos sobre o shadcn — design

Data: 2026-12-07. Estado: proposta para aprovação do dono.

## Intenção e porquê

O Reactify é um kit de UI montado **sobre o shadcn** (estilo `base-vega`, sobre
Base UI), com uma camada nossa por cima: componentes mais inteligentes
(formulário por schema, `DataTable`, ações num formato único, motivo do
desabilitado, breakpoints por contêiner, i18n pelo provider) e um
**vocabulário único** de props (`variant`, `color`, `density`, `rounded`,
`loading`).

Hoje essa relação está frouxa:

- os 51 arquivos de `src/primitives/` vieram do shadcn, mas foram editados à
  mão, sem registro do que mudou nem de qual versão vieram;
- algumas peças do kit reimplementam o que o primitivo já faz (`Button`,
  `Card`, `Progress`, `Chip`, a tabela do `DataTable`);
- não há como trazer as melhorias que o shadcn publica: a CLI nem roda no
  pacote (o `components.json` aponta aliases que não resolvem: `lib`, `hooks`).

O dono quer **reaproveitar o shadcn em vez de replicá-lo** e **trazer as
melhorias dele** para cá. Mas o foco principal continua sendo o kit (peças
novas, melhorar as atuais e as opções delas). Por isso esta entrega monta só
a base e converte o que é simples. O resto migra caso a caso, dentro do
trabalho normal do kit.

## Decidido com o dono

1. **Quem decide o quê.** O shadcn decide a estrutura do HTML, a
   acessibilidade, o comportamento (Base UI), os `data-slot` e o estilo de
   base. O Reactify decide a API pública (vocabulário), o visual do kit
   (tokens, alturas de toque, movimento) e a integração (ícones, textos,
   portal). Correções de estrutura, acessibilidade e comportamento do shadcn
   chegam sempre. Ajustes visuais deles só podem aparecer onde o kit não
   definiu um visual próprio, e só entram com o sim do dono (decisão 8).
2. **`./primitives` entrega o shadcn com as nossas correções**, não o shadcn
   puro. O primitivo serve para quem monta telas livres, sem a estrutura das
   peças do kit, e mesmo assim recebe o comportamento e o visual do kit.
3. **Duas camadas de arquivo** (abordagem Y, abaixo): a cópia do shadcn
   nunca é editada à mão, e a nossa camada reexporta e ajusta.
4. **Estilo da nossa camada em receitas `cva`** (abordagem A, abaixo), só com
   classes de token, sem CSS solto.
5. **Atualização manual por enquanto:** um comando que alguém roda.
6. **Escopo enxuto:** os dois comandos `make`, o registro, os 15 primitivos
   simples e as regras no guia. O resto migra caso a caso.
7. **A API dos componentes do kit não muda:** props, tipos, padrões e
   comportamento ficam iguais. O visual também fica igual; adotar algo
   visual do shadcn é decisão do dono, listada à parte.
8. **Mudança visual vinda do shadcn só entra com o sim do dono.** Vale para
   todo `sync` futuro. O PR de sync que traz mudança visual (diff que toca
   string de classe, na cópia ou numa receita `cva` dela) espera a aprovação
   explícita do dono, com capturas de antes e depois das páginas afetadas
   (`make docs:shots`). A aprovação geral de mesclar PRs não cobre esse caso.
   Mudança só de estrutura, acessibilidade ou comportamento segue o fluxo
   normal.

## Objetivos

- Os primitivos convertidos ficam como **reexportação da cópia intocada do
  shadcn**, com os nossos ajustes num arquivo separado e visível.
- `make primitives:sync` regenera as cópias pela CLI oficial do shadcn.
- `make primitives:check` diz o que o shadcn mudou desde a última cópia.
- Um registro diz, para cada primitivo, se está convertido, legado ou é
  próprio, e quais partes a nossa camada remontou.
- As regras ficam no guia de componente, para que toda tarefa futura do kit
  siga o novo formato e converta o legado que tocar.

## Não-objetivos (desta entrega)

- Converter os 36 primitivos com mais edições (`dialog`, `select`,
  `dropdown-menu`, `combobox`, `calendar`, `context-menu`…).
- Migrar as peças duplicadas (`Button`, `Card`, `Progress`, `Chip`, a tabela
  do `DataTable`) para cima dos primitivos.
- Reescrever em receitas `cva` as peças que já existem.
- Automatizar a checagem (action semanal).
- Decidir o que fazer com os 22 primitivos que o kit não usa.

## Anti-objetivos (fracasso, mesmo que funcione)

- Qualquer mudança de API num componente do kit ou num export de
  `./primitives` (nome, prop, tipo ou comportamento).
- Qualquer mudança visual nos primitivos convertidos ou nas peças que os
  usam, nesta entrega. Em syncs futuros, mudança visual sem o sim do dono
  (decisão 8).
- A cópia do shadcn editada à mão: isso reabre o problema que a entrega
  resolve.
- A migração virar um projeto paralelo que tira o foco do kit.

## Estado atual (medido em 2026-12-07)

A CLI do shadcn que o pacote declara (`shadcn` 4.23.1 no lock; `style: base-vega`, `iconLibrary: lucide`)
gerou os 51 primitivos num projeto de rascunho, e a saída foi comparada com
`src/primitives/`, depois de formatar com o prettier do repo e ignorar TSDoc e
imports:

| Grupo | Primitivos |
|---|---|
| Iguais, salvo TSDoc (7) | `avatar`, `button-group`, `card`, `label`, `marker`, `message`, `table` |
| 1 a 3 linhas (8) | `separator`, `bubble`, `input`, `kbd`, `scroll-area`, `skeleton`, `textarea`, `toggle` |
| 4 a 15 linhas (11) | `badge`, `field`, `switch`, `attachment`, `empty`, `progress`, `item`, `checkbox`, `message-scroller`, `collapsible`, `input-group` |
| Mais de 15 linhas (25) | `button`, `code-block`, `breadcrumb`, `spinner`, `sheet`, `trace`, `radio-group`, `pagination`, `command`, `tabs`, `alert-dialog`, `drawer`, `dialog`, `sidebar`, `popover`, `tooltip`, `sonner`, `toggle-group`, `select`, `combobox`, `questionnaire`, `dropdown-menu`, `slider`, `context-menu` (241), `calendar` (536) |

Os 15 dos dois primeiros grupos são os desta entrega.

O que a CLI entrega e como isso se traduz no repo:

- `import { cn } from "cn"` → o `cn` do kit (`lib/utils`; o lint barra o
  `cn` direto).
- `@/components/ui/<x>` → import de outro primitivo.
- `lucide-react` nos ícones (`lucide-react` já é dependência do pacote).
- `@/hooks/use-mobile`, `@/hooks/use-highlighted-code` e `@/lib/highlighter`,
  só no `sidebar` e no `code-block`, ambos fora desta entrega.
- Placeholders `cn-*` e `IconPlaceholder` do JSON cru do registry já chegam
  resolvidos pela CLI. Por isso a cópia sai da CLI, não do JSON.

## Abordagens consideradas

**Onde ficam as nossas edições** (decisão 3):

- **X. Um arquivo só, editado e mesclado.** O primitivo é o arquivo do shadcn
  com as nossas edições dentro, e a atualização reaplica tudo por mesclagem de
  três vias. Até as partes editadas recebem melhorias, mas o que é nosso fica
  misturado ao código deles, cada ajuste é uma edição, e mexer na mesma linha
  dá conflito. Descartada.
- **Y. Duas camadas de arquivo (escolhida).** A cópia do shadcn fica intocada
  e a nossa camada reexporta e ajusta. Atualizar é sobrescrever, sem
  conflito. Custo: a parte que precisa de mudança por dentro é remontada na
  nossa camada e deixa de receber melhorias sozinha; o `check` avisa.
- **Primitivo puro, ajustes só nas peças do kit.** Descartada: o dono quer as
  nossas correções em `./primitives`.

**Como organizar o estilo da nossa camada** (decisão 4):

- **A. Receita com `cva` (escolhida).** Já é dependência do pacote e é o que
  os primitivos do shadcn usam (`buttonVariants`): a nossa camada fala a
  mesma língua da base, sem dependência nova.
- **B. `tailwind-variants`.** Os "slots" casam com as partes, mas trazem uma
  dependência nova e uma segunda ferramenta de estilo. Descartada.
- **C. Estilo por atributo no CSS do tema.** CSS solto, sem checagem de tipos.
  Descartada.

**Cadência da atualização** (decisão 5): manual, no fim de cada entrega ou
por action semanal. O dono escolheu manual por enquanto.

## Arquitetura: três camadas

```
src/vendor/shadcn/<x>.tsx      ← cópia gerada pela CLI. Nunca editada à mão. Interna.
src/primitives/<x>.tsx         ← nossa camada: reexporta e ajusta. Pública (./primitives).
src/components/<seção>/<peça>/ ← peças do kit, com o vocabulário, sobre a nossa camada.
```

- **Por que `src/vendor/` e não `src/primitives/shadcn/`:**
  - o `exports` publica `./primitives/*`, e a cópia viraria subcaminho
    público (`@geminexus/reactify/primitives/shadcn/card`);
  - o `apps/docs/scripts/build-api.mjs` varre `src/primitives` e
    documentaria as cópias como primitivos.

  Em `src/vendor/`, o build (um módulo por arquivo de `src`) emite a cópia
  para o `dist`, o primitivo a importa por caminho relativo, e nenhum
  `exports` a alcança.
- **Imports da cópia:**
  - o `cn` vira `../../lib/utils`;
  - um primitivo citado por outro (`@/components/ui/separator`) aponta para
    **a nossa camada** (`../../primitives/separator`), não para a cópia
    vizinha, para que os nossos ajustes valham também dentro de outros
    primitivos;
  - `lucide-react` fica como está nesta entrega, porque nenhum dos 15 usa
    ícone (veja "Fora de escopo");
  - um import que o `sync` não sabe mapear faz o comando falhar, dizendo
    qual é.
- **A cópia é formatada pelo prettier do repo** ao ser escrita. Fica fora do
  ESLint (não a editamos, e o lint barraria código de terceiros), mas dentro
  do typecheck e do build.
- **`packages/reactify/components.json`** continua sendo a fonte da
  configuração do shadcn (`style`, `iconLibrary`, `baseColor`). O `sync` lê
  esses campos e gera o próprio `components.json` com aliases que resolvem,
  num projeto de rascunho fora do workspace (veja o `sync`). Os aliases quebrados do arquivo do
  pacote deixam de importar.

## A escada de customização

Para cada comportamento ou visual do shadcn que o kit quer diferente, vale o
degrau **mais baixo** que resolve. Vale tanto na nossa camada de primitivos
quanto nas peças do kit.

| Degrau | Quando | Exemplo | Registro |
|---|---|---|---|
| 1. Prop ou padrão | O Base UI ou o shadcn expõem a opção | `side`, `modal={false}` | — |
| 2. Classe | O ajuste é só CSS, na raiz que recebe `className` | `rounded-sm` no `Input`, `flex-col` no `DialogFooter` | — |
| 3. Partes menores / remontar | A parte pronta faz demais, ou a mudança fica num elemento interno | a viewport do `ScrollArea` | parte listada em `remounted` |
| 4. Interceptar evento | É reação a uma ação do usuário | `onOpenChange(open, details)` com `details.cancel()` | — |
| 5. Primitivo próprio | Divergimos tanto que acompanhar não compensa | candidatos: `calendar`, `context-menu` | `status: "owned"` |

No degrau 2, o `cn` do kit (`createCn` com `focus-outline` e a escala
tipográfica) resolve o conflito: a classe nossa, passada depois, vence a do
shadcn do mesmo grupo (`rounded-sm` sobre `rounded-md`, `bg-skeleton` sobre
`bg-muted`).

## Receitas `cva` (regra para peça nova ou tocada)

A peça do kit que nasce ou é reescrita guarda o visual num arquivo de receita
ao lado, `<peça>.styles.ts`, com `cva`. Ele traduz cada opção em classes de
token. Peça com várias partes tem uma receita por parte, alinhada às
`classNames` dela. O componente só junta o primitivo, a receita, os
resolvedores do vocabulário (`surfaceProps`, `densityClass`, `roundedClass`)
e o comportamento. Não há retrofit nesta entrega: a regra vale daqui para a
frente.

## O que esta entrega constrói

### 1. `make primitives:sync`

- Uso: `make primitives:sync` regenera as cópias de todos os primitivos
  `converted`; `make primitives:sync NAMES="card input"` regenera só esses,
  e é assim que um primitivo novo ou a converter entra.
- Roda no container de ferramentas, com rede.
- Gera um projeto de rascunho **fora do workspace do pnpm** (num diretório
  temporário do container, fora de `/repo`), roda nele a CLI do shadcn que o
  pacote declara em modo de leitura (`shadcn add <x> --dry-run --view <arquivo>`, que mostra o arquivo já transformado sem instalar nem gravar nada), aplica o mapa de
  imports, formata e grava em `src/vendor/shadcn/`.
  - Motivo: a CLI instala as dependências dos itens no projeto onde roda.
    Dentro de `/repo` (por exemplo em `.cache/`), o pnpm trata o rascunho
    como pacote do workspace. Na medição deste documento, isso pôs um
    importer novo no `pnpm-lock.yaml` e pacotes a mais no `node_modules`
    achatado da raiz (já desfeito).
  - Critério: depois de `sync` ou `check`, o `git status` mostra só
    `src/vendor/shadcn/` e o registro (no `check`, nada), e o lock fica
    intocado.
- A versão da CLI é a que o pacote declara (`shadcn` nas devDependencies,
  4.23.1 no lock). Subir a CLI é mudança de dependência à parte. O registry
  do shadcn é servido ao vivo, então fixar a CLI não congela o conteúdo, e
  isso é o esperado: é por ele que chegam as melhorias.
- Arquivo de apoio que a CLI traga junto (um hook, um `lib`) e que o mapa não
  cubra faz o comando falhar com o nome do import.
- Ao terminar, atualiza o registro: versão da CLI, data e o hash de cada
  cópia gravada.
- Não converte nada: a nossa camada é escrita à mão.

### 2. `make primitives:check`

- Uso: `make primitives:check`. Só lê e informa; termina com 0 mesmo quando
  há mudança (é manual, não é gate).
- Gera as cópias atuais no rascunho e compara com `src/vendor/shadcn/`.
- Imprime por primitivo convertido: `sem mudança` ou `mudou`, com o resumo
  do diff. Se o primitivo tem partes em `remounted`, lista-as como "conferir:
  o shadcn mexeu num arquivo cuja parte X remontamos". O aviso é por arquivo;
  não precisa detectar qual função mudou.
- Marca como **`visual`** o primitivo cujo diff toca string de classe
  (`className`, `cn(...)`, `cva(...)`); na dúvida, conta como visual. Esses
  pedem o sim do dono antes de entrar (decisão 8). Os demais saem como
  `estrutura/comportamento`.
- Termina com a contagem de legados e próprios. `make primitives:check
  NAME=select` imprime o diff completo entre o legado local e o shadcn atual,
  para ajudar a converter.

### 3. O registro

`packages/reactify/src/primitives/registry.json`, ao lado da nossa camada
(o build só emite `.ts`/`.tsx`, então ele não vai para o `dist`):

```json
{
  "shadcn": { "cli": "4.23.1", "style": "base-vega", "syncedAt": "2026-12-08" },
  "primitives": {
    "card": { "status": "converted", "hash": "sha256-…" },
    "scroll-area": { "status": "converted", "hash": "sha256-…", "remounted": ["ScrollArea"] },
    "select": { "status": "legacy" },
    "calendar": { "status": "legacy" }
  }
}
```

- `status`:
  - `converted`: cópia em `vendor`, e a nossa camada reexportando;
  - `legacy`: o arquivo editado de hoje;
  - `owned`: degrau 5, nosso a partir de um item do shadcn, fora do `sync`; o
    `check` só avisa o que mudou no shadcn;
  - `kit`: primitivo feito pelo kit, sem item equivalente no shadcn
    (bloco de construção novo, pelo passo 1 do guia). Fica fora do `sync` e
    do `check`. A guarda só exige que esteja no registro. Hoje nenhum dos 51
    é `kit`.
- Os 51 primitivos entram no registro. Começam `legacy`; os 15 desta
  entrega viram `converted`.

### 4. Guarda contra edição à mão da cópia

- Um teste unitário do pacote (sem rede; roda no `test:unit` e no gate, e
  também no `check:fast` quando o diff toca `src/vendor/` ou
  `src/primitives/`) confere três coisas:
  - o hash de cada arquivo de `src/vendor/shadcn/` contra o registro;
  - que todo primitivo `converted` tem a cópia;
  - que todo arquivo de `src/primitives/` está no registro.
- A mensagem de falha diz o que fazer: "não edite `src/vendor/shadcn/<x>.tsx`;
  ajuste em `src/primitives/<x>.tsx` pela escada, ou rode
  `make primitives:sync NAMES=<x>`".

### 5. Os 15 primitivos convertidos

Para cada um: o `sync` gera a cópia, e `src/primitives/<x>.tsx` passa a
reexportar dela, com o TSDoc em pt-BR de hoje e os ajustes abaixo. O que
`src/primitives/index.ts` exporta não muda.

| Primitivo | Na nossa camada |
|---|---|
| `avatar`, `button-group`, `card`, `label`, `marker`, `message`, `separator`, `table` | só reexporta, com o TSDoc |
| `input`, `textarea` | degrau 2: `rounded-sm` e `focus-visible:focus-outline-flush` |
| `kbd` | degrau 2: `rounded-xs` |
| `skeleton` | degrau 2: `bg-skeleton` |
| `bubble` | degrau 2, no `BubbleContent`: `[button,a]:focus-visible:focus-outline-flush` |
| `toggle` | degrau 2: `focus-visible:focus-outline-flush`, **também no `toggleVariants` exportado**, que o `toggle-group` (legado) usa para pintar os itens |
| `scroll-area` | degrau 3: a classe de foco fica na viewport, que não recebe `className`. A nossa camada remonta o `ScrollArea` (Root, Viewport, ScrollBar, Corner) com `focus-visible:focus-outline-flush` no lugar do `focus-visible:outline-1`; entra em `remounted` |

Pontos de atenção:

- O `cn` do kit põe `focus-outline` em conflito com `outline-style`. Confira
  a ordem das classes onde a cópia traz `outline-none`, para o foco do kit
  não sumir.
- Export `*Variants` (cva) que outro arquivo usa precisa levar o ajuste. O
  caso desta entrega é o `toggleVariants`.
- A diretiva `"use client"` fica, em cada primitivo convertido, como está
  hoje no arquivo dele (alguns têm, outros não). A nossa camada a mantém.

### 6. Regras nos guias

Em `docs/agents/componente-novo.md` (e uma linha de ponteiro no `AGENTS.md`
da raiz, na seção "Padrões do kit"):

- **As três camadas** e quem decide o quê (decisão 1).
- O passo 2 do guia ("Construa sobre `@base-ui/react`") passa a dizer: a peça
  do kit compõe sobre `src/primitives/`; vai direto ao `@base-ui/react` só
  quando não há primitivo equivalente.
- **A escada**, com o registro de `remounted` e `owned`.
- **Receita `cva`** em `<peça>.styles.ts` para peça nova ou reescrita.
- **Legado:** antes de editar um primitivo `legacy`, converta-o
  (`make primitives:sync NAMES=<x>`, a nossa camada pela escada, o registro
  como `converted`). Só usar um primitivo legado, sem editá-lo, não obriga a
  converter.
- **Primitivo novo do shadcn:** entra por `make primitives:sync NAMES=<x>`,
  já `converted`. Substitui a linha do `AGENTS.md` sobre "Primitivo trazido
  pelo `shadcn add` chega com `from "cn"`".
- A cópia em `src/vendor/shadcn/` nunca se edita.
- **Sync com mudança visual:** o PR de sync que o `check` marcou como `visual`
  leva capturas de antes e depois (`make docs:shots`) das páginas afetadas e
  só é mesclado com o sim explícito do dono, dado na hora (decisão 8). A regra
  entra também no `docs/agents/release.md`, ao lado da regra do PR "Version
  Packages".

Os caminhos e alvos novos citados nos guias passam pelo `make docs:refs`.

### 7. Atribuição do shadcn

O shadcn/ui é MIT, e o pacote publicado leva cópia literal do código dele (os
primitivos legados já levam hoje). O aviso de licença dele entra como seção
"Avisos de terceiros" no final do `packages/reactify/LICENSE`, que já está nos
`files`: o `test:pack` não muda e a cópia em `vendor` fica sem cabeçalho
gerado, o que não afeta o hash.

### 8. Changeset

`patch` para `@geminexus/reactify`, uma linha: os primitivos passam a ser
camada sobre a cópia do shadcn, sem mudança de API nem de visual.

## Critérios de aceite

1. `make primitives:sync` regenera as 15 cópias, e logo depois o
   `make primitives:check` diz `sem mudança` para todas.
2. O teste de guarda passa e falha como esperado: edição à mão numa cópia,
   primitivo `converted` sem cópia e arquivo de `primitives/` fora do
   registro.
3. **API igual:**
   - os nomes exportados por `src/primitives/index.ts` e por cada
     `./primitives/<x>` não mudam;
   - os JSON de API gerados pelo site para os 15
     (`apps/docs/public/api/primitives/*.json`) ficam iguais aos de antes,
     comparados por diff;
   - `make test:exports`, `make test:pack` e `make test:types-consumer` passam.
4. **Visual igual:** capturas `make docs:shots STATIC=1` das páginas de
   primitivos que mostram os 15 (`/primitivos/*`), antes e depois, sem
   diferença. O mesmo vale para as stories das peças do kit que usam
   `input`, `skeleton` e `textarea`. Uma diferença só passa se o dono a
   aprovar.
5. `make check:fast`, `make test:unit`, `make test:stories` e
   `make docs:build` passam.
6. Os guias trazem as regras da seção 6, e o `make docs:refs` passa.
7. Changeset presente; o aviso MIT do shadcn está no `LICENSE` do pacote.
8. `sync` e `check` não tocam o `pnpm-lock.yaml` nem o `node_modules` da
   raiz.

## Riscos

- **O docgen pode não ler a reexportação.** O `react-docgen-typescript` pode
  não reconhecer `export const Card = ShadcnCard` (ou `export { … } from`)
  como componente, nem ler o TSDoc. O critério 3 pega isso. Se acontecer, a
  nossa camada declara funções que repassam as props
  (`function Card(props: ComponentProps<typeof ShadcnCard>)`). A forma é
  escolha do construtor, desde que o JSON fique igual.
- **A CLI ou o registry mudam de formato.** O `sync` fixa a versão da CLI
  que o pacote declara (`shadcn` nas devDependencies) e grava a versão no
  registro.
- **Classe que o `cn` não sabe agrupar.** Utilitário próprio do kit fora do
  `createCn` não vence a classe do shadcn no conflito. O critério 4 pega
  isso; o conserto é estender o `createCn`, não editar a cópia.

## Fora de escopo e próximos passos (para o dono decidir a ordem)

- **Converter os legados caso a caso**, pela regra do guia, conforme o
  trabalho do kit os tocar.
- **Ícones:** o primeiro primitivo convertido que tiver ícone decide como os
  ícones do kit (`useKit().icons`) entram. Sugestão: o mapa de imports do
  `sync` troca `lucide-react` por um módulo do kit com os mesmos nomes, que
  lê o ícone pelo papel. Os 15 desta entrega não têm ícone.
- **`primitives/dialog` importa o `Button` do kit** (a camada de baixo
  dependendo da de cima). Corrigir ao converter o `dialog`.
- **Peças duplicadas** (`Button`, `Card`, `Progress`, `Chip`, a tabela do
  `DataTable`): migrar para cima do primitivo, com receita `cva`, quando
  forem tocadas.
- **Os 22 primitivos sem uso no kit:** decidir quais viram peça do kit, numa
  spec à parte.
- **Checagem automática** (action semanal), se a manual não bastar.

## Deixado ao construtor

- A forma da reexportação (`export { … } from`, `export const` ou função que
  repassa), desde que o critério 3 valha.
- A linguagem dos scripts (seguir o padrão de `scripts/`, em `.mjs` com
  testes `*.test.mjs` sem rede) e onde fica o mapa de imports.
- O formato exato da saída do `check`.
- Como o teste de guarda calcula o hash (conteúdo do arquivo como está no
  disco, já formatado).
