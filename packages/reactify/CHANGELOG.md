# @geminexus/reactify

## 0.2.0

### Minor Changes

- 0d6acf3: Configuração do kit em tempo de execução.

  - `createKit` monta a configuração visual do app (escala, raios, tamanho, densidade) e entra no `<KitProvider kit>`. Em tempo de execução, `useKitConfig` e `updateConfig` leem e trocam a configuração, e `onConfigChange` avisa o app de cada troca.
  - A pessoa ganha preferências próprias, gravadas no navegador: `useKitPreferences` controla tema, tamanho (`small`, `default`, `large`, `x-large`) e densidade.
  - Script da primeira pintura, para a UI nascer já no tema, tamanho e densidade certos, em três formas: `kitScript` (texto), `<KitScript nonce>` e `@geminexus/reactify/kit-init.js` (arquivo, para CSP estrita). O `themeScript` continua funcionando e agora também aplica o `kit-size` e o `kit-density` gravados.
  - **Mudança visível:** a UI fica ~6,7% maior abaixo do breakpoint de celular; para manter o tamanho anterior, `createKit({ scale: 1 })`.
  - O `--spacing` e o texto passam a ser multiplicados por `--kit-scale`: o código do app que usa `p-*` e `text-*` também escala.
  - Os raios passam a ser em rem e escalam com a interface (`--kit-radius-factor`).
  - Sem `density` (nem `KitDefaults`), `DataTable`, `Chip`, `ChipGroup`, `Alert`, `Pagination`, `ButtonToggle`, `List` e o `Skeleton` de tabela seguem a densidade da subárvore (`data-density` do ancestral e `data-kit-density` do `<html>`), como já faziam os campos, o `Card` e o `ListItem`. A `List` em linhas, sem densidade nenhuma, continua no `comfortable`.
  - O `defaults.global.density` do provider raiz agora chega por CSS (`data-kit-density`), sem render extra.
  - No celular, o selo de situação do cartão da `DataTable` quebra o texto em vez de sair cortado no tamanho `x-large`, e o seletor de ordem desce para a linha de baixo. O rótulo da `BottomNav` segue a escala do breakpoint, mas não cresce com o degrau de tamanho da pessoa (`large` e `x-large` não o aumentam; `small` ainda o reduz), e o espaçamento da barra (margem, respiro lateral, vão e distância do fim da tela) segue a mesma regra, para os cinco caberem inteiros em 390px; ele quebra em até duas linhas e os ícones ficam na mesma linha.

## 0.1.1

### Patch Changes

- e949c95: Primitivos passam a ser uma camada sobre a cópia do shadcn, sem mudança de API nem de visual.

## 0.1.0

Primeira versão pública do kit de UI para React: componentes, tema e vitrine, prontos para qualquer app. Tudo sai de `@geminexus/reactify`; os primitivos ficam em `@geminexus/reactify/primitives`.

### Provedores

- `KitProvider`: idioma, moeda, link do router, rota ativa, tela do celular e padrões de props, na raiz.
- `KitDefaults`: padrões de props para uma subárvore.

### Casca

- `AppShell`: a grade da tela, com barra, painéis laterais, conteúdo e navegação do celular.
- `AppBar`: a barra do topo, com menu, marca, título, busca e ações.
- `Drawer`: o painel lateral permanente, em rail ou temporário.
- `BottomNav`: a navegação fixa do celular.
- `NavList`, `NavItemLabel` e `NavIconBadge`: a lista de navegação, o rótulo com contagem e o ícone com selo.
- `Page` e `PageHeader`: a estrutura da página e o cabeçalho com título e ações.
- `Container`, `Row`, `Col` e `Stack`: largura limitada, grade de 12 colunas e pilhas com a escala do kit.
- `SplitLayout`: conteúdo e lateral lado a lado a partir de um breakpoint.

### Formulário

- `FormBuilder`: o formulário inteiro por configuração, com validação pelo schema e erro do servidor.
- `FormDialog`: o formulário num diálogo, com etapas.
- `FormSections` e `FormSubmitError`: as seções dentro do formulário do app e o erro do envio.
- `SaveBar`: a barra de alterações não salvas.
- Campos: `TextField`, `TextareaField`, `NumberField`, `CurrencyField`, `SecretField`, `OtpField`, `DateField`, `SelectField`, `AutocompleteField`, `RadioField`, `CheckboxField`, `SwitchField`, `SliderField` e `FileField`.

### Dados

- `DataTable`: tabela por colunas, com ordem, filtro, busca, página e seleção, e cartões no celular.
- `TableFilters`: filtros com os campos do formulário e uma pílula por filtro.
- `List` e `ListItem`: registros em linhas ou grade de cartões, com os estados de carregando, vazio e erro.
- `Metric`: um número com nome e variação dita em texto.

### Feedback

- `Alert`: aviso fixo na página, por tom.
- `Progress`: andamento em barra ou anel.
- `QueryState`: esqueleto, vazio, erro, sem acesso ou conteúdo de uma busca.
- `Skeleton`: o lugar do conteúdo que carrega.
- `toast` e `Toaster`: avisos passageiros de qualquer ponto do app.
- `confirm`: pergunta de sim ou não sem estado no app.

### Navegação

- `Breadcrumbs`: a trilha até a página atual.
- `Tabs`: seções irmãs, uma de cada vez, com rota por `href`.
- `Stepper`: as etapas de um processo, ou um assistente com painéis.
- `Pagination`: a troca de página de uma lista longa.
- `CommandPalette`: busca e executa ações com Ctrl+K.

### Sobreposição

- `Dialog`: diálogo modal que vira bottom sheet no celular.
- `Confirmation`: a confirmação declarativa, com gatilho próprio.
- `Popover`: painel flutuante ancorado a um botão.
- `Tooltip`: dica curta no mouse e no foco.

### Ações

- `Button`: dispara uma ação ou leva a outra página, com motivo do desabilitado e carregando.
- `ActionBar`: as ações de uma página, com a principal à vista.
- `ActionMenu` e `ContextMenu`: as ações de uma linha ou área, pelas reticências ou pelo clique direito.

### Seleção

- `ButtonToggle`: botões que ficam marcados, um ou vários.
- `ChipGroup`: chips que marcam, com quebra de linha.

### Conteúdo

- `Card`: superfície com mídia, título, conteúdo e ações.
- `Chip`: rótulo curto num tom.
- `CodeBlock`: código com destaque de sintaxe e botão de copiar.
- `Markdown`: renderizador de Markdown que aguenta texto em stream.
- `TruncatedText` e `TruncatedTextGroup`: texto cortado com o inteiro num tooltip.

### Primitivos

- `@geminexus/reactify/primitives`: as peças de base sobre `@base-ui/react`, como `Button`, `Dialog`, `Select`, `Tabs`, `Table`, `Tooltip` e `Calendar`, para montar o que o kit não traz pronto.

### Helpers

- `@geminexus/reactify/helpers`: formatação (`formatNumber`, `formatDate`, `formatBytes`, `compareText`, `useFormat`), máscaras e regras (`applyMask`, `rules`), breakpoints (`useDisplay`, `useBreakpoint`, `useContainerDisplay`, `useResponsiveValue`), dados (`useCollection`, `queryItems`), estado (`useControllableState`, `useDraft`) e `errorDetail`.

### Tema e foundations

- Tokens de cor, tipografia, raio, sombra e movimento nos temas claro e escuro, com os pares texto e fundo em AA.
- Densidade, foco e breakpoints em CSS, e o vocabulário de props comum: `variant`, `color`, `density` e `rounded`.
- Customização num formato só: `className`, `classNames`, `slots` e `icons`; textos em `messages` (pt-BR e en-US).
- Setup de tema: `themeScript` (script inline que evita o flash do tema antes de o provider montar), `ThemeScope` (uma subárvore num tema fixo, independente do app) e `useTheme` (o tema em vigor e como trocá-lo).
