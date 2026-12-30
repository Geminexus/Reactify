# Todos os componentes

As peças públicas do kit, por categoria. A marcada com API leva à referência gerada dos tipos.

## Casca

- [AppBar](https://geminexus.github.io/Reactify/componentes/app-bar.md): A barra do topo da casca: botão de menu, marca, navegação em linha, título, uma busca no meio e as ações à direita.
- [AppShell](https://geminexus.github.io/Reactify/componentes/app-shell.md): A casca da tela: barra do topo, painéis laterais, conteúdo e a navegação do celular, numa grade só.
- [AuthLayout](https://geminexus.github.io/Reactify/componentes/auth-layout.md): A tela centrada fora do app: entrar, criar conta, recuperar senha, convite. Marca, título, formulário e a linha de troca numa coluna estreita, com painel lateral opcional.
- [BottomNav](https://geminexus.github.io/Reactify/componentes/bottom-nav.md): A navegação do celular: uma pílula fixa no pé da tela com os links, ações e grupos `mobile` da mesma config da Drawer.
- [Col](https://geminexus.github.io/Reactify/componentes/row.md#col): Coluna de uma `Row`.
- [Container](https://geminexus.github.io/Reactify/componentes/row.md#container): Contêiner de largura: limita e centra o conteúdo (`contained` até 1152px, `narrow` até 768px) e, por padrão, dá as calhas laterais do kit.
- [Drawer](https://geminexus.github.io/Reactify/componentes/drawer.md): O painel lateral da casca: permanente, rail ou temporário, com a navegação por config ou um conteúdo livre.
- [Grid](https://geminexus.github.io/Reactify/componentes/grid.md): Grade que põe quantas colunas couberem com a largura mínima pedida, sem breakpoint, seguindo o espaço que tem.
- [NavIconBadge](https://geminexus.github.io/Reactify/componentes/drawer.md#nav-icon-badge): O ícone do item com o selo da contagem por cima, no canto do fim (rail e BottomNav).
- [NavItemLabel](https://geminexus.github.io/Reactify/componentes/drawer.md#nav-item-label): O rótulo visível do item, num nó só: o texto fica na árvore acessível e só a contagem positiva vai em `sr-only`, como sufixo (`messages.navItemCount` ou `messages.navItemTotal`): o nome sai "Pedidos, 3 pendentes" sem repetir o rótulo no DOM.
- [NavList](https://geminexus.github.io/Reactify/componentes/drawer.md#nav-list): Lista da navegação por config (uso interno da Drawer).
- [Page](https://geminexus.github.io/Reactify/componentes/page.md): A estrutura de uma página do app: trilha, cabeçalho com título e ações, avisos, abas, conteúdo e a barra de salvar.
- [PageHeader](https://geminexus.github.io/Reactify/componentes/page.md#page-header): O cabeçalho da `Page`: ícone, título, meta, descrição e ações, com a trilha dentro dele quando `breadcrumbsPlacement` é `bottom`.
- [Row](https://geminexus.github.io/Reactify/componentes/row.md): Grade de 12 colunas: a `Row` é a linha, cada `Col` diz a largura por breakpoint, e o `Container` limita e centra a página.
- [ScrollRow](https://geminexus.github.io/Reactify/componentes/scroll-row.md): Fileira que rola na horizontal: chips, avatares, cards e capas, com setas nas pontas, gesto, esmaecimento e seleção opcional.
- [ScrollRowItem](https://geminexus.github.io/Reactify/componentes/scroll-row.md#scroll-row-item): Um item da `ScrollRow` com valor e estado.
- [Section](https://geminexus.github.io/Reactify/componentes/section.md): Faixa de página com rótulo, título, descrição, ações e conteúdo, no respiro e na largura certos: o bloco de uma página de apresentação ou de uma página longa de app.
- [SplitLayout](https://geminexus.github.io/Reactify/componentes/split-layout.md): Conteúdo e uma lateral, lado a lado a partir de um breakpoint e empilhados abaixo dele, com um lado preso ao rolar e, se quiser, a divisa que redimensiona e recolhe a lateral.
- [Stack](https://geminexus.github.io/Reactify/componentes/stack.md): Pilha ou fileira com o espaço da escala do kit; a direção, o espaço e o alinhamento podem mudar por breakpoint.
- [UserMenu](https://geminexus.github.io/Reactify/componentes/user-menu.md): O menu da conta: o avatar (ou a pessoa inteira) abre a pessoa, as ações da conta e o sair. Para o canto da AppBar e o pé da barra lateral.

## Contenção

- [Accordion](https://geminexus.github.io/Reactify/componentes/accordion.md): Seções que abrem e fecham no lugar, uma embaixo da outra: perguntas frequentes, grupos de configuração, detalhes de uma etapa.
- [AccordionItem](https://geminexus.github.io/Reactify/componentes/accordion.md#accordion-item): Um item do `Accordion`, para escrever os itens como `children` em vez de `items`.
- [ActionBar](https://geminexus.github.io/Reactify/componentes/action-bar.md): As ações de uma página, de um painel ou de uma seleção: a principal sempre à vista e o resto recolhido em “Mais ações” quando falta largura.
- [ActionMenu](https://geminexus.github.io/Reactify/componentes/action-menu.md): As ações de uma linha ou de um cartão atrás das reticências (ou de um botão seu). Diz por que a ação está bloqueada e confirma antes de destruir.
- [Button](https://geminexus.github.io/Reactify/componentes/button.md): Dispara uma ação ou leva a outra página. Diz por que está desabilitado, mostra o carregando e confirma antes de destruir.
- [Card](https://geminexus.github.io/Reactify/componentes/card.md): Superfície de quadro com mídia, título, conteúdo e ações, empilhados ou lado a lado (`layout`), com cada região trocável por `slots`. Vira link ou botão inteiro (`href`, `onClick`), seção da página com `headingLevel` e contêiner de breakpoint com `breakpointsOf`.
- [Chip](https://geminexus.github.io/Reactify/componentes/chip.md): Rótulo curto num tom: atributo, etiqueta removível, filtro ligado ou o carimbo de estado de um pedido. O rótulo longo quebra, nunca corta.
- [Confirmation](https://geminexus.github.io/Reactify/componentes/dialog.md#confirmation): A confirmação do kit: um `Dialog` com papel `alertdialog`, caixa centrada também no celular, Cancelar e o botão de confirmar.
- [ContextMenu](https://geminexus.github.io/Reactify/componentes/context-menu.md): As ações de uma área pelo clique direito ou pelo toque longo, com as mesmas `ActionConfig` do `ActionMenu`. É atalho: as ações seguem à vista.
- [CopyButton](https://geminexus.github.io/Reactify/componentes/copy-button.md): Botão que copia um texto e confirma ali mesmo: o ícone vira ✓ por um instante e o leitor de tela ouve a confirmação. Só ícone, ou com rótulo.
- [Dialog](https://geminexus.github.io/Reactify/componentes/dialog.md): Diálogo modal com título, corpo que rola e rodapé de ações. Abre pelo gatilho sem estado no app, vira bottom sheet no celular e pergunta antes de perder o que foi digitado.
- [DialogFold](https://geminexus.github.io/Reactify/api/DialogFold.md): A dobra do sheet do celular: o marcador, sem altura, que diz até onde o sheet abre.
- [Lightbox](https://geminexus.github.io/Reactify/componentes/lightbox.md): A imagem em tela cheia sobre o fundo escuro: uma foto ampliada, ou a galeria com setas, gesto, contador e legenda.
- [LightboxGroup](https://geminexus.github.io/Reactify/api/LightboxGroup.md): Liga as imagens de dentro numa galeria só: cada `<Image zoom />` abre o `Lightbox` nela mesma, e as setas passam pelas outras, na ordem em que aparecem na página.
- [List](https://geminexus.github.io/Reactify/componentes/list.md): Registros em linhas ou em grade de cartões, com mídia, carimbo, ações e destino, os estados de carregando, vazio e erro e a rolagem infinita (`hasMore` e `onEndReached`).
- [ListItem](https://geminexus.github.io/Reactify/componentes/list.md#list-item): Conteúdo de um item de lista: posição, mídia, título, descrição, detalhes, `meta`, `status` e ações, numa grade de seis colunas (posição, mídia, texto, meta, status, ações).
- [ListItemActions](https://geminexus.github.io/Reactify/api/ListItemActions.md): Ações do item, na ponta.
- [ListItemCover](https://geminexus.github.io/Reactify/api/ListItemCover.md): Capa do item.
- [ListItemDescription](https://geminexus.github.io/Reactify/api/ListItemDescription.md): Texto de apoio sob o título; quebra inteiro, sem corte.
- [ListItemDetails](https://geminexus.github.io/Reactify/api/ListItemDetails.md): Linha de dados secundários (cliente, data, valor), sob a descrição.
- [ListItemMedia](https://geminexus.github.io/Reactify/api/ListItemMedia.md): Mídia antes do texto (avatar, miniatura, placa com ícone ou código), ocupando todas as linhas.
- [ListItemMeta](https://geminexus.github.io/Reactify/api/ListItemMeta.md): Dado curto na ponta (data, contagem, indicador, código).
- [ListItemPosition](https://geminexus.github.io/Reactify/api/ListItemPosition.md): Posição da linha na List `ordered` (`formatNumber("integer")`).
- [ListItemStatus](https://geminexus.github.io/Reactify/api/ListItemStatus.md): Situação do item (em geral um `Chip`).
- [ListItemTitle](https://geminexus.github.io/Reactify/api/ListItemTitle.md): O título do item.
- [Popover](https://geminexus.github.io/Reactify/componentes/popover.md): Painel flutuante ancorado a um botão, para filtros, ajustes rápidos e um resumo de contexto. Guarda o próprio estado, e o conteúdo fecha o painel por `{ close }`.
- [ScrollIndex](https://geminexus.github.io/Reactify/api/ScrollIndex.md): Índice de rolagem rápida (o A–Z dos contatos) ao lado de uma lista longa, com seções livres (letras, anos, estados).
- [ThemeToggle](https://geminexus.github.io/Reactify/componentes/theme-toggle.md): Botão que troca o tema do app entre claro e escuro (ou segue o aparelho) e grava a escolha. A página troca com um fade ou abrindo em círculo a partir do botão.
- [Tooltip](https://geminexus.github.io/Reactify/componentes/tooltip.md): Dica curta ao passar o mouse ou focar com o teclado: nomeia um botão só de ícone ou mostra o atalho de uma ação.
- [Tour](https://geminexus.github.io/Reactify/componentes/tour.md): O passeio guiado de boas-vindas: cada passo destaca uma parte da tela e explica o que ela faz, com Voltar, Próximo e Pular.

## Navegação

- [Breadcrumbs](https://geminexus.github.io/Reactify/componentes/breadcrumbs.md): A trilha até a página atual, a partir de links prontos. Recolhe o meio num menu quando é longa e mostra o nome inteiro do nível cortado.
- [CommandPalette](https://geminexus.github.io/Reactify/componentes/command-palette.md): Busca e executa ações de qualquer ponto do app, com Ctrl+K (⌘K). Filtra por rótulo e sinônimos, mostra os recentes e busca no servidor.
- [Pagination](https://geminexus.github.io/Reactify/componentes/pagination.md): Troca a página de uma lista longa. Mostra a janela de números na tela larga e “Página X de Y” no celular, com alvo de toque de 44px.
- [Stepper](https://geminexus.github.io/Reactify/componentes/stepper.md): As etapas de um processo e onde a pessoa está nele. Com painéis, vira assistente: Voltar, Continuar, validação antes de avançar e Concluir.
- [Tabs](https://geminexus.github.io/Reactify/componentes/tabs.md): Seções irmãs da mesma tela, uma de cada vez. Rola quando não cabe, guarda o que foi digitado no painel e segue a rota com `href`.

## Formulário

- [AutocompleteField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#autocomplete-field): Opção buscável de uma lista longa fora do `FormBuilder`.
- [CheckboxField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#checkbox-field): Sim ou não com caixa de seleção, fora do `FormBuilder`.
- [ColorField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#color-field): Cor fora do `FormBuilder`, com o mesmo painel do campo `color` do formulário.
- [CurrencyField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md#currency-field): Valor em moeda fora do `FormBuilder`, no formato do `locale` e da `currency` do `KitProvider`.
- [DateField](https://geminexus.github.io/Reactify/componentes/campos-de-data.md): Uma data, um intervalo ou uma hora do dia, digitados na máscara do `locale` ou escolhidos no calendário e na lista de horários, com limites, dias bloqueados e feriados. Servem soltos ou no `FormBuilder`, pelo `type: "date"` e `type: "time"`.
- [FileField](https://geminexus.github.io/Reactify/componentes/campos-de-arquivo.md): Arquivos por arrastar e soltar ou pelo seletor, com tipo, tamanho e quantidade conferidos, o envio de cada um com progresso e os anexos que já estão no servidor. Serve solto ou no `FormBuilder`, pelo `type: "file"`.
- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md): O formulário inteiro por configuração: seções, colunas, validação pelo schema zod, envio e erro do servidor.
- [FormDialog](https://geminexus.github.io/Reactify/componentes/form-dialog.md): O FormBuilder num diálogo: abre pelo gatilho, envia e fecha, faz etapas e pergunta antes de perder o que foi digitado.
- [FormSections](https://geminexus.github.io/Reactify/componentes/form-sections.md): As seções e a grade do FormBuilder dentro do formulário do app: o `useForm`, o envio e o botão continuam dele.
- [NumberField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md#number-field): Número fora do `FormBuilder`, com os botões e o teclado do campo `number`.
- [OtpField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md#otp-field): Código de uso único fora do `FormBuilder`, uma casa por dígito, com colar e navegação pelo teclado.
- [RadioField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#radio-field): Uma opção com todas à vista, fora do `FormBuilder`.
- [SaveBar](https://geminexus.github.io/Reactify/componentes/save-bar.md): A barra arredondada de alterações não salvas, com Descartar e Salvar (desce para uma segunda linha quando o texto não cabe), presa ao pé (ou ao topo) da área que rola.
- [SearchField](https://geminexus.github.io/Reactify/componentes/search-field.md): Busca de texto livre com sugestões: Enter busca o que foi digitado, e as sugestões são atalhos (link, ação ou preencher e buscar).
- [SecretField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md#secret-field): Senha e segredos fora do `FormBuilder`, com o botão de mostrar e ocultar de `revealable`.
- [SelectField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md): Escolher entre opções: lista, busca, botões de opção, caixa de marcar, chave e faixa. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.
- [SliderField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#slider-field): Valor numa faixa fora do `FormBuilder`, com o desenho do campo `slider`.
- [SwitchField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#switch-field): Ligar e desligar fora do `FormBuilder`.
- [TagsField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md#tags-field): Etiquetas de texto livre fora do `FormBuilder`: palavras-chave, e-mails de convite, códigos.
- [TextareaField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md#textarea-field): Texto de várias linhas fora do `FormBuilder`, com o desenho do campo `textarea` do formulário.
- [TextField](https://geminexus.github.io/Reactify/componentes/campos-de-texto.md): Digitar texto, senha, código, número e dinheiro, com máscara, contador e formato do `locale`. Cada campo serve solto, com `value` e `onChange`, ou no `FormBuilder`, pelo `type`.
- [TimeField](https://geminexus.github.io/Reactify/componentes/campos-de-data.md#time-field): Hora do dia fora do `FormBuilder`, com a mesma máscara e a mesma lista de horários do campo `time` do formulário.

## Dados e exibição

- [Avatar](https://geminexus.github.io/Reactify/componentes/avatar.md): Foto de uma pessoa ou marca, com as iniciais do nome de reserva sem imagem, enquanto carrega e se falhar. Tem anel, marca no canto e o grupo com +N.
- [AvatarGroup](https://geminexus.github.io/Reactify/componentes/avatar.md#avatar-group): Avatares lado a lado, cada um entrando um quarto do lado sobre o anterior, separados por um fio da cor da superfície (num `Card`, a do cartão).
- [Badge](https://geminexus.github.io/Reactify/componentes/badge.md): Selo sobre o canto de um ícone, botão ou avatar: a contagem do que espera a pessoa, ou um ponto de novidade.
- [BarChart](https://geminexus.github.io/Reactify/componentes/bar-chart.md): Gráfico de barras para o painel: em pé ou deitadas, lado a lado ou empilhadas, com eixo formatado, legenda, dica e a tabela de dados para o leitor de tela.
- [Carousel](https://geminexus.github.io/Reactify/componentes/carousel.md): Carrossel de slides com gesto, setas, pontos ou contador, laço, vários por vez e troca automática com pausa.
- [CodeBlock](https://geminexus.github.io/Reactify/componentes/code-block.md): Código com destaque de sintaxe e botão de copiar. O realce carrega sob demanda e, em stream, colore só as linhas novas.
- [DataTable](https://geminexus.github.io/Reactify/componentes/data-table.md): Tabela por configuração de colunas: ordena, filtra, busca e pagina sozinha ou pelo servidor, marca linhas para ações em lote e vira cartões no celular.
- [DescriptionList](https://geminexus.github.io/Reactify/componentes/description-list.md): Pares de rótulo e valor em texto, como os dados de um pedido ou de um cliente, em linha ou empilhados pela largura da própria lista.
- [Divider](https://geminexus.github.io/Reactify/componentes/divider.md): Fio que separa blocos de conteúdo, deitado ou em pé, com um rótulo opcional no meio: o “ou” entre dois caminhos, a data de um grupo.
- [DonutChart](https://geminexus.github.io/Reactify/componentes/donut-chart.md): Gráfico de rosca (ou de pizza) para o painel: a participação de cada parte num total, com o total no miolo, legenda com a porcentagem, dica e a tabela de dados para o leitor de tela.
- [ExpandableText](https://geminexus.github.io/Reactify/api/ExpandableText.md): Texto longo recolhido em `lines` linhas, com "Ler mais" para abrir por inteiro ali mesmo (uma biografia, uma descrição).
- [Highlight](https://geminexus.github.io/Reactify/componentes/search-field.md#highlight): O texto com o termo da busca em destaque (`<mark>`), sem diferenciar caixa nem acento.
- [Image](https://geminexus.github.io/Reactify/componentes/image.md): Imagem com a caixa reservada antes de carregar, entrada suave e uma reserva no mesmo tamanho quando não há foto ou ela falha.
- [Kbd](https://geminexus.github.io/Reactify/componentes/kbd.md): Tecla ou atalho de teclado como a pessoa o vê no teclado dela: ⌘K no Mac, Ctrl K no resto. O mesmo texto liga o atalho à ação, com o `useShortcut`.
- [LineChart](https://geminexus.github.io/Reactify/componentes/line-chart.md): Gráfico de linha para o painel: a evolução de um ou mais números no tempo, em linha ou área, com eixo formatado, legenda, dica e a tabela de dados para o leitor de tela.
- [Markdown](https://geminexus.github.io/Reactify/componentes/markdown.md): O renderizador de Markdown do kit, com tabelas, listas de tarefa e código. Aguenta texto em stream sem piscar e não executa HTML cru.
- [Metric](https://geminexus.github.io/Reactify/componentes/metric.md): Um número com nome, em algarismos tabulares, com a variação contra o período anterior dita em texto e não só na cor.
- [Person](https://geminexus.github.io/Reactify/componentes/person.md): Uma pessoa, conta ou empresa em linha: avatar, nome e uma linha de apoio. Para a célula de tabela, a lista de responsáveis e o cartão de perfil.
- [RelativeTime](https://geminexus.github.io/Reactify/componentes/relative-time.md): Quanto tempo faz, ou falta, desde uma data: "há 5 minutos", "ontem", "em 3 dias". O texto se atualiza sozinho e a data completa fica na dica.
- [Reveal](https://geminexus.github.io/Reactify/componentes/reveal.md): Conteúdo que entra com movimento quando a rolagem chega nele, inteiro ou em cascata, sem esconder nada no HTML do servidor.
- [Sparkline](https://geminexus.github.io/Reactify/componentes/sparkline.md): Gráfico pequeno, sem eixos, que mostra a tendência de um número: em linha, área ou barras, na largura do contêiner.
- [StatusDot](https://geminexus.github.io/Reactify/componentes/status-dot.md): Um ponto colorido com o estado de algo e o texto que o diz: online, ao vivo, sincronizando.
- [TableFilters](https://geminexus.github.io/Reactify/componentes/table-filters.md): Os filtros de uma lista com os campos do formulário e uma pílula por filtro aplicado; num contêiner estreito, os campos vão para um painel.
- [Timeline](https://geminexus.github.io/Reactify/componentes/timeline.md): Sequência de acontecimentos no tempo, ligados por uma linha: o histórico de um pedido, a atividade de um cliente, as etapas de uma entrega.
- [TreeView](https://geminexus.github.io/Reactify/componentes/tree-view.md): Árvore de itens aninhados: categorias, pastas, plano de contas, permissões. Abre e fecha, seleciona, busca os filhos sob demanda e filtra pela busca.
- [TruncatedText](https://geminexus.github.io/Reactify/componentes/truncated-text.md): Texto que corta com reticências quando não cabe, em uma linha ou em várias. Cortado, abre o texto inteiro num tooltip no mouse e no foco.
- [TruncatedTextGroup](https://geminexus.github.io/Reactify/componentes/truncated-text.md#truncated-text-group): Um provider para vários textos cortados (as células de uma tabela): os tooltips dividem o atraso, e passar de um ao outro abre na hora.

## Seleção

- [ButtonToggle](https://geminexus.github.io/Reactify/componentes/button-toggle.md): Botões que ficam marcados: a forma de ver uma lista, o período de um relatório, o estilo do texto. Um ou vários, com o motivo do item bloqueado.
- [ChipGroup](https://geminexus.github.io/Reactify/componentes/chip-group.md): Chips que marcam: filtros de status, categorias, tamanhos. Um ou vários, com o ✓ no filtro, e quebram de linha quando não cabem.
- [Rating](https://geminexus.github.io/Reactify/componentes/rating.md): Nota em estrelas: a pessoa escolhe, com mouse, toque ou teclado, ou a peça só mostra a nota, com fração.

## Feedback

- [Alert](https://geminexus.github.io/Reactify/componentes/alert.md): Aviso fixo na página, com ícone e texto em cada tom: o que aconteceu, o próximo passo e, se preciso, as ações.
- [EmptyState](https://geminexus.github.io/Reactify/api/EmptyState.md): Estado vazio fora de uma busca: o que falta, por quê e a ação que resolve.
- [ErrorPage](https://geminexus.github.io/Reactify/componentes/error-page.md): A tela inteira de um estado do app: página que não existe, sem acesso, falha do servidor, sem conexão e manutenção, com texto e ações prontos.
- [Progress](https://geminexus.github.io/Reactify/componentes/progress.md): O andamento de uma tarefa longa, em barra ou em anel, com a porcentagem ou sem saber quanto falta.
- [QueryState](https://geminexus.github.io/Reactify/componentes/query-state.md): Decide o que a tela de uma busca mostra: o esqueleto, o vazio com a ação que resolve, o erro com Tentar de novo, o sem acesso ou o conteúdo.
- [Skeleton](https://geminexus.github.io/Reactify/componentes/skeleton.md): O lugar do conteúdo enquanto ele carrega, com a forma dele: texto, lista, cartão, tabela, avatar, métrica ou formulário.
- [Toaster](https://geminexus.github.io/Reactify/componentes/toaster.md): O host dos avisos passageiros: o `KitProvider` já o monta, e o app chama `toast()` de qualquer lugar.

## Apresentação

- [CallToAction](https://geminexus.github.io/Reactify/componentes/call-to-action.md): A faixa de chamada no fim da página: o convite, uma frase e as ações, num painel destacado ou de ponta a ponta, centrada ou dividida com uma imagem.
- [Feature](https://geminexus.github.io/Reactify/componentes/feature.md): Um recurso, benefício ou passo: ícone num quadro tonal, título e uma frase. Vários numa grade formam a seção de recursos.
- [Footer](https://geminexus.github.io/Reactify/componentes/footer.md): O rodapé do site: a marca com a frase dela, as colunas de links, as redes sociais e a faixa de baixo com os direitos e os links legais.
- [Hero](https://geminexus.github.io/Reactify/componentes/hero.md): A abertura de uma página de apresentação: rótulo, título grande, descrição, ações e a mídia, centrados ou lado a lado, com um desenho de fundo opcional.
- [Marquee](https://geminexus.github.io/Reactify/componentes/marquee.md): Faixa que anda sozinha, em laço: logos de clientes, selos, depoimentos curtos. Para no hover e no foco, e não anda no movimento reduzido.
- [PricingCard](https://geminexus.github.io/Reactify/componentes/pricing-card.md): Um plano numa tabela de preços: nome, para quem serve, preço na moeda do app, o botão e a lista do que inclui, com destaque para o recomendado.
- [Testimonial](https://geminexus.github.io/Reactify/componentes/testimonial.md): Depoimento de um cliente: a citação, quem disse (foto, nome, cargo) e, se quiser, a nota em estrelas e a marca da empresa.

## Provedores

- [KitDefaults](https://geminexus.github.io/Reactify/componentes/kit-provider.md#kit-defaults): Padrões de props para uma subárvore: uma seção de botões tonais, um formulário todo compacto.
- [KitProvider](https://geminexus.github.io/Reactify/componentes/kit-provider.md): A fronteira do kit com o app: idioma, moeda, link do router, rota ativa, tela do celular e padrões de props, num provider só na raiz.
