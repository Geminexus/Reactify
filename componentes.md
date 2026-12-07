# Todos os componentes

As peças públicas do kit, por categoria. A marcada com API leva à referência gerada dos tipos.

## Casca

- [AppBar](https://geminexus.github.io/Reactify/componentes/app-bar.md): A barra do topo da casca: botão de menu, marca, título, uma busca no meio e as ações à direita.
- [AppShell](https://geminexus.github.io/Reactify/componentes/app-shell.md): A casca da tela: barra do topo, painéis laterais, conteúdo e a navegação do celular, numa grade só.
- [BottomNav](https://geminexus.github.io/Reactify/componentes/bottom-nav.md): A navegação do celular: uma pílula fixa no pé da tela com os links `mobile` da mesma config da Drawer.
- [Col](https://geminexus.github.io/Reactify/componentes/row.md#col): Coluna de uma `Row`.
- [Container](https://geminexus.github.io/Reactify/componentes/row.md#container): Contêiner de largura: limita e centra o conteúdo (`contained` até 1152px, `narrow` até 768px) e, por padrão, dá as calhas laterais do kit.
- [Drawer](https://geminexus.github.io/Reactify/componentes/drawer.md): O painel lateral da casca: permanente, rail ou temporário, com a navegação por config ou um conteúdo livre.
- [NavIconBadge](https://geminexus.github.io/Reactify/componentes/drawer.md#nav-icon-badge): O ícone do item com o selo da contagem por cima, no canto do fim (rail e BottomNav).
- [NavItemLabel](https://geminexus.github.io/Reactify/componentes/drawer.md#nav-item-label): O rótulo visível do item.
- [NavList](https://geminexus.github.io/Reactify/componentes/drawer.md#nav-list): Lista da navegação por config (uso interno da Drawer).
- [Page](https://geminexus.github.io/Reactify/componentes/page.md): A estrutura de uma página do app: trilha, cabeçalho com título e ações, avisos, abas, conteúdo e a barra de salvar.
- [PageHeader](https://geminexus.github.io/Reactify/componentes/page.md#page-header): O cabeçalho da `Page`: ícone, título, meta, descrição e ações, com a trilha dentro dele quando `breadcrumbsPlacement` é `bottom`.
- [Row](https://geminexus.github.io/Reactify/componentes/row.md): Grade de 12 colunas: a `Row` é a linha, cada `Col` diz a largura por breakpoint, e o `Container` limita e centra a página.
- [SplitLayout](https://geminexus.github.io/Reactify/componentes/split-layout.md): Conteúdo e uma lateral de largura fixa, lado a lado a partir de um breakpoint e empilhados abaixo dele, com um lado preso ao rolar.
- [Stack](https://geminexus.github.io/Reactify/componentes/stack.md): Pilha ou fileira com o espaço da escala do kit; a direção, o espaço e o alinhamento podem mudar por breakpoint.

## Contenção

- [ActionBar](https://geminexus.github.io/Reactify/componentes/action-bar.md): As ações de uma página, de um painel ou de uma seleção: a principal sempre à vista e o resto recolhido em “Mais ações” quando falta largura.
- [ActionMenu](https://geminexus.github.io/Reactify/componentes/action-menu.md): As ações de uma linha ou de um cartão atrás das reticências (ou de um botão seu). Diz por que a ação está bloqueada e confirma antes de destruir.
- [Button](https://geminexus.github.io/Reactify/componentes/button.md): Dispara uma ação ou leva a outra página. Diz por que está desabilitado, mostra o carregando e confirma antes de destruir.
- [Card](https://geminexus.github.io/Reactify/componentes/card.md): Superfície de quadro com mídia, título, conteúdo e ações, empilhados ou lado a lado (`layout`), com cada região trocável por `slots`. Vira link inteiro com `href`, seção da página com `headingLevel` e contêiner de breakpoint com `breakpointsOf`.
- [Chip](https://geminexus.github.io/Reactify/componentes/chip.md): Rótulo curto num tom: atributo, etiqueta removível, filtro ligado ou o carimbo de estado de um pedido. O rótulo longo quebra, nunca corta.
- [Confirmation](https://geminexus.github.io/Reactify/componentes/dialog.md#confirmation): A confirmação do kit: um `Dialog` com papel `alertdialog`, caixa centrada também no celular, Cancelar e o botão de confirmar.
- [ContextMenu](https://geminexus.github.io/Reactify/componentes/context-menu.md): As ações de uma área pelo clique direito ou pelo toque longo, com as mesmas `ActionConfig` do `ActionMenu`. É atalho: as ações seguem à vista.
- [Dialog](https://geminexus.github.io/Reactify/componentes/dialog.md): Diálogo modal com título, corpo que rola e rodapé de ações. Abre pelo gatilho sem estado no app, vira bottom sheet no celular e pergunta antes de perder o que foi digitado.
- [List](https://geminexus.github.io/Reactify/componentes/list.md): Registros em linhas ou em grade de cartões, com mídia, carimbo, ações e destino, e os estados de carregando, vazio e erro.
- [ListItem](https://geminexus.github.io/Reactify/componentes/list.md#list-item): Conteúdo de um item de lista: ícone ou mídia, título, descrição, `meta` e ações.
- [Popover](https://geminexus.github.io/Reactify/componentes/popover.md): Painel flutuante ancorado a um botão, para filtros, ajustes rápidos e um resumo de contexto. Guarda o próprio estado, e o conteúdo fecha o painel por `{ close }`.
- [Tooltip](https://geminexus.github.io/Reactify/componentes/tooltip.md): Dica curta ao passar o mouse ou focar com o teclado: nomeia um botão só de ícone ou mostra o atalho de uma ação.

## Navegação

- [Breadcrumbs](https://geminexus.github.io/Reactify/componentes/breadcrumbs.md): A trilha até a página atual, a partir de links prontos. Recolhe o meio num menu quando é longa e mostra o nome inteiro do nível cortado.
- [CommandPalette](https://geminexus.github.io/Reactify/componentes/command-palette.md): Busca e executa ações de qualquer ponto do app, com Ctrl+K (⌘K). Filtra por rótulo e sinônimos, mostra os recentes e busca no servidor.
- [Pagination](https://geminexus.github.io/Reactify/componentes/pagination.md): Troca a página de uma lista longa. Mostra a janela de números na tela larga e “Página X de Y” no celular, com alvo de toque de 44px.
- [Stepper](https://geminexus.github.io/Reactify/componentes/stepper.md): As etapas de um processo e onde a pessoa está nele. Com painéis, vira assistente: Voltar, Continuar, validação antes de avançar e Concluir.
- [Tabs](https://geminexus.github.io/Reactify/componentes/tabs.md): Seções irmãs da mesma tela, uma de cada vez. Rola quando não cabe, guarda o que foi digitado no painel e segue a rota com `href`.

## Formulário

- [AutocompleteField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#autocomplete-field): Opção buscável de uma lista longa fora do `FormBuilder`.
- [CheckboxField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#checkbox-field): Sim ou não com caixa de seleção, fora do `FormBuilder`.
- [CurrencyField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md#currency-field): Valor em moeda fora do `FormBuilder`, no formato do `locale` e da `currency` do `KitProvider`.
- [DateField](https://geminexus.github.io/Reactify/componentes/campos-de-data.md): Uma data ou um intervalo, digitado na máscara do `locale` ou escolhido no calendário, com limites, dias bloqueados e feriados. Serve solto ou no `FormBuilder`, pelo `type: "date"`.
- [FileField](https://geminexus.github.io/Reactify/componentes/campos-de-arquivo.md): Arquivos por arrastar e soltar ou pelo seletor, com tipo, tamanho e quantidade conferidos, o envio de cada um com progresso e os anexos que já estão no servidor. Serve solto ou no `FormBuilder`, pelo `type: "file"`.
- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md): O formulário inteiro por configuração: seções, colunas, validação pelo schema zod, envio e erro do servidor.
- [FormDialog](https://geminexus.github.io/Reactify/componentes/form-dialog.md): O FormBuilder num diálogo: abre pelo gatilho, envia e fecha, faz etapas e pergunta antes de perder o que foi digitado.
- [FormSections](https://geminexus.github.io/Reactify/componentes/form-sections.md): As seções e a grade do FormBuilder dentro do formulário do app: o `useForm`, o envio e o botão continuam dele.
- [NumberField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md#number-field): Número fora do `FormBuilder`, com os botões e o teclado do campo `number`.
- [OtpField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md#otp-field): Código de uso único fora do `FormBuilder`, uma casa por dígito, com colar e navegação pelo teclado.
- [RadioField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#radio-field): Uma opção com todas à vista, fora do `FormBuilder`.
- [SaveBar](https://geminexus.github.io/Reactify/componentes/save-bar.md): A barra arredondada de alterações não salvas, com Descartar e Salvar (desce para uma segunda linha quando o texto não cabe), presa ao pé (ou ao topo) da área que rola.
- [SecretField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md#secret-field): Senha e segredos fora do `FormBuilder`, com o botão de mostrar e ocultar de `revealable`.
- [SelectField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md): Escolher entre opções: lista, busca, botões de opção, caixa de marcar, chave e faixa. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.
- [SliderField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#slider-field): Valor numa faixa fora do `FormBuilder`, com o desenho do campo `slider`.
- [SwitchField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#switch-field): Ligar e desligar fora do `FormBuilder`.
- [TextareaField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md#textarea-field): Texto de várias linhas fora do `FormBuilder`, com o desenho do campo `textarea` do formulário.
- [TextField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md): Digitar texto, senha, código, número e dinheiro, com máscara, contador e formato do `locale`. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.

## Dados e exibição

- [CodeBlock](https://geminexus.github.io/Reactify/componentes/code-block.md): Código com destaque de sintaxe e botão de copiar. O realce carrega sob demanda e, em stream, colore só as linhas novas.
- [DataTable](https://geminexus.github.io/Reactify/componentes/data-table.md): Tabela por configuração de colunas: ordena, filtra, busca e pagina sozinha ou pelo servidor, marca linhas para ações em lote e vira cartões no celular.
- [Markdown](https://geminexus.github.io/Reactify/componentes/markdown.md): O renderizador de Markdown do kit, com tabelas, listas de tarefa e código. Aguenta texto em stream sem piscar e não executa HTML cru.
- [Metric](https://geminexus.github.io/Reactify/componentes/metric.md): Um número com nome, em algarismos tabulares, com a variação contra o período anterior dita em texto e não só na cor.
- [TableFilters](https://geminexus.github.io/Reactify/componentes/table-filters.md): Os filtros de uma lista com os campos do formulário e uma pílula por filtro aplicado; num contêiner estreito, os campos vão para um painel.
- [TruncatedText](https://geminexus.github.io/Reactify/componentes/truncated-text.md): Texto que corta com reticências quando não cabe, em uma linha ou em várias. Cortado, abre o texto inteiro num tooltip no mouse e no foco.
- [TruncatedTextGroup](https://geminexus.github.io/Reactify/componentes/truncated-text.md#truncated-text-group): Um provider para vários textos cortados (as células de uma tabela): os tooltips dividem o atraso, e passar de um ao outro abre na hora.

## Seleção

- [ButtonToggle](https://geminexus.github.io/Reactify/componentes/button-toggle.md): Botões que ficam marcados: a forma de ver uma lista, o período de um relatório, o estilo do texto. Um ou vários, com o motivo do item bloqueado.
- [ChipGroup](https://geminexus.github.io/Reactify/componentes/chip-group.md): Chips que marcam: filtros de status, categorias, tamanhos. Um ou vários, com o ✓ no filtro, e quebram de linha quando não cabem.

## Feedback

- [Alert](https://geminexus.github.io/Reactify/componentes/alert.md): Aviso fixo na página, com ícone e texto em cada tom: o que aconteceu, o próximo passo e, se preciso, as ações.
- [Progress](https://geminexus.github.io/Reactify/componentes/progress.md): O andamento de uma tarefa longa, em barra ou em anel, com a porcentagem ou sem saber quanto falta.
- [QueryState](https://geminexus.github.io/Reactify/componentes/query-state.md): Decide o que a tela de uma busca mostra: o esqueleto, o vazio com a ação que resolve, o erro com Tentar de novo, o sem acesso ou o conteúdo.
- [Skeleton](https://geminexus.github.io/Reactify/componentes/skeleton.md): O lugar do conteúdo enquanto ele carrega, com a forma dele: texto, lista, cartão, tabela ou avatar.
- [Toaster](https://geminexus.github.io/Reactify/componentes/toaster.md): O host dos avisos passageiros: o `KitProvider` já o monta, e o app chama `toast()` de qualquer lugar.

## Provedores

- [KitDefaults](https://geminexus.github.io/Reactify/componentes/kit-provider.md#kit-defaults): Padrões de props para uma subárvore: uma seção de botões tonais, um formulário todo compacto.
- [KitProvider](https://geminexus.github.io/Reactify/componentes/kit-provider.md): A fronteira do kit com o app: idioma, moeda, link do router, rota ativa, tela do celular e padrões de props, num provider só na raiz.
