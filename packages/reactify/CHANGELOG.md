# @geminexus/reactify

## 0.6.0

### Minor Changes

- ec58070: Peça nova `Banner`: a faixa de anúncio de borda a borda, para a novidade no topo da página de apresentação e para o aviso de sistema no topo do app (dentro do `banner` do `AppShell`). Tons do kit em `flat` ou `tonal`, ícone, ação (`ActionConfig`), link no texto, `align`, `sticky` com área segura, `closable` (controlado ou não) e `storageKey` para não voltar depois de fechada. `urgent` (padrão com `color="danger"`) anuncia na hora.
- b95fe9c: Peça nova `ButtonGroup`: botões do kit encostados numa peça só, para ações vizinhas (zoom, desfazer e refazer). `variant`, `color`, `size`, `rounded` e `disabled` dados no grupo valem em todos os botões, e o botão que escreve o próprio vence; `orientation` empilha e `block` ocupa a largura toda em partes iguais. É um grupo com nome (`label`) para o leitor de tela.
- c8296b1: Peça nova `Calendar`: o calendário solto na página, fora do campo de data. `selection` escolhe o modo (`single`, `multiple`, `range` ou `none`), cada um com o próprio par de props, controlado ou não (`value`, `values`, `range`). `min`, `max` e `isDateDisabled` (com motivo), mês controlado (`month`, `onMonthChange`), `numberOfMonths` lado a lado quando cabem no contêiner, `getDayMarker` para a agenda do mês (ponto no tom do kit, contagem no `size="lg"`, rótulo no nome do dia), `renderDay`, `loading`, `readonly`, `disabled` e `fullWidth`. O primitivo `Calendar` (`./primitives`) passa a aceitar `month` e `onMonthChange`.
- 4b6a071: `Carousel`: miniaturas, vertical e troca por opacidade. `thumbnails` põe uma faixa de miniaturas (uma por slide, no lugar dos pontos), embaixo ou ao lado (`thumbnailsPosition`, por breakpoint), que rola sozinha para mostrar a do slide à vista. `orientation="vertical"` anda de cima para baixo, com a altura em `--carousel-height`. `transition="fade"` troca os slides no lugar, por opacidade, com gesto de deslizar no toque. O progresso da troca automática aparece também no contador e na miniatura do slide à vista. Estados novos na raiz: `data-orientation`, `data-transition` e `data-thumbnails`.

  Correção: com `align="center"` e vários slides por vez, a seta andava uma página inteira: os slides do meio nunca paravam no centro e cada ponta mostrava um buraco no lugar de um slide. Agora cada slide tem a sua parada e o seu ponto, e os vizinhos inteiros à vista levam `data-active`.

- c0bb2fc: Campo novo `CascadeField` (`type: "cascade"` no `FormBuilder`): escolher um caminho numa hierarquia (categoria, subcategoria e produto; estado, cidade e bairro), com uma coluna por nível no painel. O valor é o caminho, a lista dos `value` da raiz à opção escolhida. O gatilho mostra o caminho inteiro (`separator`), `changeOnSelect` aceita um nível intermediário e `loadChildren` busca os filhos sob demanda. No celular, o painel mostra uma coluna por vez, com "Voltar". Teclado de árvore: setas, Enter, Home, End e busca por letra.
- b18cb73: Peça nova `Chat`: a conversa, com a lista de mensagens que acompanha a mais nova (e o botão de voltar ao fim quando a pessoa rolou para cima) e o campo de escrever preso embaixo. Mensagens por dados (`id`, `role`, `content`, `status`, `createdAt`, `author`, `attachments`, `actions`), em grupos por autor e com a marca do dia; resposta chegando aos poucos (`status: "streaming"`, pelo `Markdown` do kit), pontos de “escrevendo” (`busy`), Parar (`onStop`), falha com Tentar de novo (`onRetry`), vazio com perguntas prontas (`suggestions`), anexos, limite de caracteres e ações por mensagem. A lista é um registro com nome; a mensagem nova é anunciada uma vez, e a resposta em stream, só quando termina. Papéis de ícone novos: `send`, `stop` e `attach`.
- b95fe9c: Peça nova `Collapsible`: um trecho que abre e fecha no lugar, com a altura animada (abre na duração base, fecha na rápida, sem salto). `trigger` é o botão do kit, com a seta que gira; `open`, `defaultOpen` e `onOpenChange`; `block`, `chevron`, `disabled` e `keepMounted`. O conteúdo fecha o trecho pelos filhos em função ou por `useCollapsible()`, e sem `trigger` um botão de fora o controla (`panelId`).
- f469602: Peça nova `CountUp`: o número que conta até o valor quando entra na tela, para a prova social de uma página de apresentação. `format` pelos formatos do kit, `prefix` e `suffix`, `from`, `duration` e `animate`; a largura é a do valor final desde o início, e o leitor de tela lê só o valor final.
- f469602: Peça nova `Countdown`: a contagem regressiva até uma data (fim da promoção, validade de um código), em caixas ou numa linha de texto (`layout`), com `units`, `size`, `variant`, `color`, `length`, `completed` e `onComplete`. Um temporizador só, que troca na virada do segundo e para com a aba escondida; `role="timer"` com texto calmo para o leitor de tela e aviso nos marcos. O helper `useCountdown(data, opções)` entrega só os números.
- 1befbef: `DateField` com `range`: `presets` põe atalhos de período ao lado do calendário (acima dele, numa fila que rola de lado, em tela estreita). `true` traz os do kit (Hoje, Últimos 7 dias, Últimos 30 dias, Este mês, Mês passado, Este ano), no idioma do `KitProvider`; uma lista `{ id, label, range(hoje) }` traz os do app. O atalho do valor fica marcado, e o que sai de `min` e `max` ou atravessa um dia bloqueado fica desabilitado. Helper novo `dateRangePreset(id, hoje)` (com `dateRangePresetIds`), puro, para a mesma conta fora do campo. Vale também no filtro de período do `TableFilters`.
- 1befbef: Campo novo `DateTimeField` (`type: "datetime"` no `FormBuilder`): data e hora num valor só, um `Date`, digitadas na máscara do `locale` ("dd/mm/aaaa hh:mm") ou escolhidas num painel com o calendário e a lista de horários do dia. `min` e `max` valem com a hora, `step` define o passo da lista, `hourCycle` fixa o relógio e `valueFormat="iso"` troca o valor pelo texto local `yyyy-MM-ddTHH:mm`.
- 8f900fa: Peça nova `Fab`: o botão de ação flutuante. `<Fab icon={…} label="Novo pedido" onClick={…} />` fica preso a um canto (`position`), acima da área segura do aparelho e da `BottomNav` da casca, ou a um contêiner (`anchor="container"`). `extended` mostra o rótulo (aceita valor por breakpoint); com `actions` (`ActionConfig`), abre uma pilha de ações acima dele (o "speed dial"), com `backdrop` opcional; `draggable` deixa a pessoa arrastá-lo até a borda que preferir, e `storageKey` guarda a posição.
- 83e7469: Peça nova `Faq`: a seção de perguntas frequentes de uma página de apresentação. O título fica ao lado das perguntas no contêiner largo e em cima delas no estreito (`layout`), num acordeão que abre uma por vez. Cada pergunta tem link direto (`#faq-<id>`, que abre e rola até ela), `searchable` põe a busca nas perguntas e nas respostas, e `structuredData` escreve os dados `FAQPage` (JSON-LD), só com texto. Os helpers `faqStructuredData` e `jsonLdScriptText` saem em `helpers`, para quem monta o bloco no `<head>`.
- b95fe9c: Peça nova `Heading`: um título no papel tipográfico do kit, com o nível (`level`, a tag e a estrutura da página) separado do tamanho (`size`: `title`, `heading`, `display`, `section`, `hero`), mais `color`, `align` e `wrap`.
- 8f900fa: Peça nova `ImageCompare`: a comparação antes e depois. Dois conteúdos sobrepostos (imagem `{ src, alt }` ou qualquer nó) e uma divisa que segue o ponteiro, o toque e o teclado; a alça é um `slider`. `value`/`defaultValue`/`onValueChange` (0 a 100), `orientation` (`horizontal`, `vertical`), `aspect`, `rounded`, `beforeLabel`/`afterLabel` e `disabled`.
- f469602: Peça nova `Kanban`: quadro de colunas com cartões que mudam de coluna e de ordem (pedidos por etapa, funil de vendas, tarefas por status). Arrasto com mouse e toque (pela alça) e o mesmo pelo teclado, com cada passo anunciado ao leitor de tela; `onItemMove` avisa ao soltar, com a coluna, a posição e os vizinhos. Coluna com contagem, `limit`, ação, vazio próprio e `disabled` com motivo; cartão no formato padrão ou por `renderItem`; `loading`, `empty` e `readonly`. Ícone novo por papel: `dragHandle`.
- 4b6a071: `Lightbox`: zoom da imagem à vista e faixa de miniaturas. O zoom (`zoomable`, ligado por padrão; `maxZoom`, padrão 4) vale por pinça com dois dedos, toque duplo e duplo clique no ponto tocado, roda com Ctrl, teclas `+`, `-` e `0` e três botões na faixa de cima; ampliada, a imagem se desloca pelo arrasto, pela roda e pelas setas, dentro da caixa. `thumbnails` põe a faixa de miniaturas sob a legenda (`thumb` no item; na `Image` com `zoomSrc`, o próprio `src`). A galeria passou a animar a entrada (antes abria direto). O `LightboxGroup` acompanha as imagens que entram e saem com a galeria aberta. Partes novas `toolbar`, `thumbnails` e `thumbnail`, estados `data-zoomed` e `data-panning`, e papéis de ícone `zoomIn`, `zoomOut` e `zoomReset`.
- b95fe9c: Peça nova `Link`: o link de texto. Navega pelo `linkRenderer` do `KitProvider`; o destino que sai do app abre em nova aba, com a seta (papel de ícone novo `external`) e o aviso ao leitor de tela. `color`, `underline` (`always`, `hover`, `none`), `external`, `newTab`, `externalIcon`, `prependIcon` e `appendIcon`.
- 1bbf8ba: `List`: `reorderable` e `onReorder`. Cada linha ganha uma alça que arrasta com mouse e toque e, pelo teclado, pega (espaço ou Enter), anda (setas, Home e End), solta e cancela (Esc), com cada passo anunciado. O `onReorder` entrega o item, a posição de antes, a nova e os `items` na ordem nova; sem o app gravar, a lista guarda a ordem até os dados mudarem. Parte nova `handle` e estados `data-grabbed`, `data-dragging` e `data-drop` no item. O arrasto do `Kanban` passou a usar o mesmo motor interno, sem mudança de comportamento.
- 733c58c: `List`: `swipeActions` dá a cada item uma ação de deslizar por lado (`start` e `end`). No toque, a linha acompanha o dedo, mostra a faixa da ação e, solta além do limiar, a executa; a mesma ação entra sozinha no menu do item, para o mouse, o teclado e o leitor de tela. O item que sai da lista com o foco dentro entrega o foco ao vizinho. `useSwipeGesture` ganha `moveOnReducedMotion`, para o gesto que segue o dedo também com movimento reduzido.
- 5f75644: Peça nova `LoadingOverlay`: o véu de carregamento sobre um trecho da tela. Enquanto `loading`, cobre o conteúdo com o indicador e o `label`, e o conteúdo fica inerte, sem sair do lugar. `delay` (padrão 200ms) evita o pisca da operação curta; `backdrop` (`scrim`, `blur`, `opaque`), `fullscreen` e `indicator`.
- c0bb2fc: Campo novo `MentionsField` (tipo `mentions` no `FormBuilder`): texto longo com menções. Digitar um gatilho (`@`) no começo de uma palavra abre a lista de sugestões junto ao texto, que filtra sem caixa nem acento; setas andam, Enter ou Tab escolhe, Esc fecha. `options` dá as sugestões do `@` (opções, textos ou a função que as busca no servidor) e `triggers`, as de outros gatilhos (`{ "#": pedidos }`). A menção fica realçada; apagar qualquer parte dela a apaga inteira. O valor é um texto só, com cada menção escrita como `@[Ana Lima](ana)`: os helpers novos `parseMentions` (o texto à vista e quem foi mencionado) e `formatMention` (escreve uma menção num texto inicial) leem e montam esse formato.
- 5f75644: Peça nova `Menubar`: a barra de menus de um app (Arquivo, Editar, Exibir), descrita por dados. Os itens são `ActionConfig` (confirmação, andamento, `href`, motivo do desabilitado), mais `shortcut` (o atalho à vista), `type: "separator"`, `type: "checkbox"` e `type: "submenu"`. Uma parada de Tab, setas entre os menus. `collapsed` (padrão `{ mobile: true }`) recolhe a barra num botão com os menus como submenus. Primitivo novo `Menubar` em `./primitives`.
- 8f900fa: Peça nova `Meter`: o medidor de uma escala conhecida (uso de disco, limite do plano, nota), em barra (`linear`) ou em arco de meia volta (`gauge`), com `role="meter"`. `thresholds` muda a cor do traço por faixa e marca as divisas no trilho; `formatValue` troca o texto do valor; no arco, `children` põe conteúdo no centro.
- 5f75644: Menu de site com painel na `AppBar`: o grupo da `nav` com `layout: "panel"` abre um painel largo no lugar do menu suspenso. Os links do grupo aceitam `icon` e `description`, cada grupo de dentro vira uma coluna com título e `featured` põe um cartão de destaque (`NavFeatured`). O gatilho é um botão que expande e o painel traz links comuns; um painel só serve a todos os grupos, e trocar de grupo o move e redimensiona sem fechar. Na `Drawer`, na `NavList` e na `BottomNav` o grupo abre como qualquer outro. Partes novas da `AppBar`: `navPanel`, `navPanelItem` e `navPanelFeatured`. Primitivo novo `NavigationMenu` (`@geminexus/reactify/primitives`), sobre o do Base UI, com o movimento do kit.
- 4b6a071: Campos novos `MonthField`, `YearField` e `WeekField` (`type: "month"`, `"year"` e `"week"`), para o período inteiro, sem dia. O mês guarda `"2026-12"` e a semana, `"2026-W53"` (os formatos do ISO 8601, os do `<input type="month">` e `type="week"`); o ano guarda o número. O mês e o ano se digitam com máscara ou se escolhem numa grade (setas nas quatro direções, PageUp e PageDown trocam de ano ou de página); a semana se escolhe no calendário, que mostra as semanas do ISO, de segunda a domingo, com o número na margem. `min` e `max` no formato do valor. Helpers novos: `monthRange`, `yearRange` e `weekRange` devolvem o primeiro e o último dia do período, e `toMonthValue` e `toWeekValue` escrevem o mês e a semana de uma data. O `formatDate` ganhou o formato `"month"` (“dezembro de 2026”).
- 83e7469: Peça nova `PricingComparison`: a comparação dos planos linha a linha, para ficar abaixo dos `PricingCard` numa página de preços. Planos nas colunas (`plans`, com preço, descrição, botão e `featured`) e recursos nas linhas (`groups` ou `features`), com `true`/`false`, valor em texto e `hint` por recurso. É uma tabela para o leitor de tela, com o sim e o não ditos em texto. A partir de 768px de contêiner mostra todas as colunas, com o cabeçalho dos planos preso no topo (`stickyHeader`); abaixo disso, um plano por vez, com seletor (`plan`, `defaultPlan`, `onPlanChange`). Slots `plan` e `cell`.
- 8f900fa: Peça nova `QrCode`: o código QR de um texto ou endereço, em SVG. `<QrCode value="https://…" />` sai preto sobre branco nos dois temas, com a zona de silêncio. `size` (pixels ou `"full"`), `level` (`L`, `M`, `Q`, `H`), `margin`, `color`, `background`, `label` e `icon` (a marca no centro, que sobe o nível para `Q`). O valor vazio ou longo demais mostra um aviso no lugar do código. O codificador é do kit, sem dependência nova; os helpers `qrCodeMatrix` e `qrCodeSvg` geram o mesmo código para baixar ou desenhar em outro lugar.
- b95fe9c: Peça nova `ScrollArea`: a região que rola por dentro com a barra fina do kit. `direction` (`vertical`, `horizontal`, `both`), `maxHeight`, esmaecimento na ponta que tem mais conteúdo (`fade`), barra que aparece ao rolar, no hover e no foco (`scrollbar="auto"`) ou sempre (`"always"`), e região com nome e parada de Tab quando rola (`label`).
- 4b6a071: `SliderField` (campo `slider`): `orientation="vertical"` põe a régua em pé, com as marcas ao lado e o comprimento em `--slider-length`; `scale` troca a régua linear pela logarítmica (`"log"`) ou por uma curva dada em duas funções (`SliderScale`), com o valor do formulário no número real e o leitor de tela ouvindo o valor, não a posição. O primitivo `Slider` passou a camada sobre a cópia do shadcn (remontado), com as mesmas exportações, e ganhou `valueText`.
- b95fe9c: Peça nova `Spinner`: o indicador de andamento solto. Sem `size`, sai na altura e na cor do texto em volta; `size` (`sm` a `xl`) e `color` (tom do kit ou cor CSS) fixam os dois. `label` é o nome para o leitor de tela (o "Carregando" do idioma por padrão) e `label={null}` o deixa decorativo. Fica parado no movimento reduzido.
- b95fe9c: Peça nova `SplitButton`: a ação principal e, colada nela, a seta que abre o menu das variações (`actions`, em `ActionConfig`). `loading` mantém a largura e bloqueia a seta; `disabled` em texto mostra o motivo; `href` faz da principal um link; `block`, `open`, `defaultOpen` e `onOpenChange`. A seta tem nome próprio, tirado do rótulo (texto novo `moreOptionsOf` nas mensagens).
- 83e7469: Peça nova `Stats`: a faixa de números de uma página de apresentação ("12.480 pedidos entregues", "98% no prazo"). Cada item traz o valor, o formato, o rótulo e a descrição; o número conta até o valor ao entrar na tela (o `CountUp`) e a faixa se arruma pela largura do contêiner (lado a lado, dois a dois ou empilhada). `variant`, `align`, `size`, `dividers` e `columns` ajustam a forma; para o leitor de tela é uma lista de pares com o valor final.
- b95fe9c: Peça nova `Table`: a tabela comum, por dados, sem o motor da `DataTable`. Colunas com `format` (número pelo `locale`, alinhado ao fim), `align`, `width`, `nowrap` e `footer` (linha de totais); `density`, `striped`, `dividers`, `stickyHeader` com `maxHeight`, `caption` ou `label`, coluna que nomeia a linha (`rowHeader`), linha que abre (`onItemClick` ou `itemHref`) e vazio. Sem largura, rola de lado com o esmaecimento na ponta que esconde colunas.
- b95fe9c: Peça nova `Text`: um texto no papel tipográfico do kit. `size` escolhe o papel (`body`, `lead`, `ui`, `meta`, `caption`, `label`), `color` a cor (a tinta, a apagada, os tons de estado ou a herdada, todas com AA), `as` a tag, mais `weight`, `align`, `wrap` e `numeric`.
- 0f090d2: `createKit`: chave nova `neutral`, a cor de onde saem os neutros (fundo, cartão, borda, texto apagado e sombra) nos dois temas; o kit usa o matiz dela e reduz a croma. Os temas prontos trazem o `neutral` de cada um, e o fundo escuro deixa de ser azulado em todos (o `default` segue idêntico). O `graphite` troca a marca para um azul-aço (`#4a6fa5`), porque o primário quase cinza lia como desabilitado, e a serifa do `honey` ganha fonte em todas as plataformas.
- 2764a7f: Temas prontos: `themePreset(nome)` devolve a marca, o acento, o raio e a fonte de um dos sete temas do kit (`default`, `graphite`, `forest`, `lagoon`, `iris`, `honey`, `rose`), para espalhar no `createKit` e sobrescrever por chave (`createKit({ ...themePreset("forest"), brand: "#166534" })`) ou passar ao `updateConfig`. `themePresets` traz os nomes e os valores como dado, para o seletor do app. Todos passam o contraste do kit no claro e no escuro e só usam fontes do sistema.
- c0bb2fc: Peça nova `TransferList`: a lista de transferência. Duas listas lado a lado, o que dá para escolher e o que foi escolhido, com marcar por caixa (e marcar todos), mover pelos botões do meio, por Enter ou por duplo clique, e o valor nos ids escolhidos, na ordem da direita. `searchable` (busca por lista), `reorderable` (a alça de ordenar da `List` nos escolhidos), `max`, item travado com motivo, `readonly`, `loading` e `name` para o formulário nativo. Sem largura, as listas empilham pelo contêiner.
- c0bb2fc: Campo novo `TreeSelectField` (no `FormBuilder`, `type: "tree-select"`): a escolha numa hierarquia. O gatilho, na moldura dos campos, abre um painel com a `TreeView` do kit; o valor é o `id` do nó ou, com `multiple`, a lista dos ids (caixa por nó, o pai marca os filhos e fica em traço com parte deles). `leafOnly` (só as folhas são valor), `searchable` (busca no painel), `maxLabels`, `clearable` e `defaultExpanded`. O gatilho resume a escolha como o `SelectField`, e o pai com tudo marcado aparece no lugar dos filhos.

### Patch Changes

- c3eadaf: `Accordion`: controlado pelo id em texto (`value="prazo"`), o acordeão entrava em laço de renderização quando o app trocava o valor ("Too many re-renders"). A lista interna agora é a mesma enquanto o valor de fora não muda.
- 88f3720: Calendário (`Calendar`, `DateField` e o primitivo) em RTL: a seta para a esquerda leva ao dia seguinte e a da direita, ao anterior, como a grade aparece na tela. O calendário lê a direção do texto em volta; em LTR nada muda.
- c8296b1: Calendário (`DateField` e o primitivo): o número do dia escolhido não sobe mais 2px em relação aos vizinhos. O primitivo aceita `month` e `onMonthChange` (mês controlado).
- 3ad6fe6: `DataTable`: o vazio por filtro passa a ser o do `QueryState` (`filtered`), e o "Limpar filtros" sai em contorno neutro, o mesmo peso nas duas peças.
- 1befbef: `DateField` e `TimeField`: o painel do calendário e o da lista de horários (um `dialog`) passam a ter nome acessível, o rótulo do campo.
- ead2bcb: `Footer`: o aviso de nova aba do link externo entra entre parênteses no nome acessível ("Status (abre em nova aba)"). No navegador, a forma antiga saía com a vírgula solta ("Status , abre em nova aba").
- 854b1e1: `Banner`: ao fechar, a faixa recolhe a altura e some em 150 ms, com a curva de saída, e só então sai da árvore (o que vem abaixo sobe sem salto). Estado novo `data-closing` na raiz; com movimento reduzido, a troca é direta.
- 854b1e1: `Card` clicável: a mídia aproxima na duração base (220 ms) e volta na rápida (150 ms), com a curva de saída. Antes eram 320 ms nos dois sentidos.
- a55ca19: Movimento dos controles: o `Chip` clicável troca de cor na duração rápida e afunda no toque, como o `Button` (antes trocava direto). O giro do indicador de espera sai dos tokens do kit: token `--duration-spin` (1000ms) e classe `motion-spin`, no lugar do `animate-spin` do Tailwind, em `Spinner`, `Button`, `Chip`, `ActionMenu`, `TreeView`, `CommandPalette`, `QueryState` e toast.
- 9b01cee: Saída mais curta que a entrada onde faltava: a seta do `Accordion` volta na duração rápida ao fechar, e o rail da `Drawer` recolhe na rápida, com a curva de saída. O sheet fechado por gesto não passa mais do teto de 320 ms (ia a 360 ms no gesto fraco).
- 854b1e1: `DataTable`: o conteúdo da linha expandida entra com o fade da troca no lugar (4px de subida, 220 ms), e a seta vira em 220 ms ao abrir e volta em 150 ms, com a curva de saída. Antes o conteúdo aparecia direto.
- 854b1e1: `Metric`: o valor, a variação e a série que chegam depois do esqueleto (`loading`) entram com o fade da troca no lugar (4px de subida, 220 ms). A primeira renderização não anima.
- 854b1e1: O esqueleto pulsa no ciclo contínuo do kit (1600 ms, ritmo constante), pela utilidade nova `motion-skeleton`, no lugar do `animate-pulse` de 2 s; vale para o `Skeleton`, os pontos de "escrevendo" da conversa e a marca pendente do calendário. Com movimento reduzido, fica parado.
- 9b01cee: `TreeView`: os filhos abrem e fecham animando a altura (abre na duração base, fecha na rápida), como o `Accordion` e o `Collapsible`. O nó fechado segue sem filhos no DOM: a lista desmonta depois da saída. Com movimento reduzido, a troca é direta.
- c173f5a: Gestos de arrasto (folha do `Dialog`, divisa do `SplitLayout`, `ScrollRow`, `ScrollIndex` e `ColorField`): a captura do ponteiro deixa de lançar erro quando o motor a recusa (no Firefox, toque rápido em que o ponteiro já subiu); o gesto segue sem ela.

## 0.5.0

### Minor Changes

- 5a3c49f: Peça nova `Accordion` (com `AccordionItem`): seções que abrem e fecham no lugar, por `items` ou por filhos, com `multiple`, três estilos, modo separado, ícone, descrição e selo por item, e conteúdo que fecha o próprio item.
- 644be1e: `AppBar` fora do `AppShell` com `nav`: no celular, onde a fila em linha some, um botão de menu abre a mesma navegação numa gaveta (fecha ao escolher um item e quando a rota muda). `mobileMenu={false}` desliga; `slotProps.mobileMenu` ajusta a gaveta (lado, rodapé com a chamada da página).
- 97b6cbc: `ActionConfig`: o `onSelect` pode devolver uma promessa. A ação fica em andamento sozinha (desabilitada, com o indicador) na `ActionBar`, no `ActionMenu`, no `ContextMenu` e na `CommandPalette` até a promessa terminar, sem `useState` no app. Se rejeitar, o kit avisa o erro num toast (o `errorMessage` da ação, senão o detalhe do erro, senão o texto genérico); `successMessage` avisa o fim bom.
- c423e7b: Peça nova `AuthLayout`: a tela centrada fora do `AppShell` (entrar, criar conta, recuperar senha, convite), com marca, título, formulário, linha de troca, rodapé de termos, ações no canto, painel lateral opcional (`aside`, por breakpoint) e desenho de fundo.
- 644be1e: Peça nova `Badge`: selo sobre o canto de um ícone, botão ou avatar, com contagem (teto `max`, some no zero), ponto, pulso, quatro cantos, encaixe em conteúdo redondo e rótulo acessível com plural.
- 59affbf: `BottomNav`: o "Mais" mostra a soma das pendências (`badge`) dos itens que ficam dentro dele.
- 8d3d606: `ButtonToggle`: no trilho (`variant="tonal"` e `"solo"`), sem `multiple`, a marca do item escolhido desliza até o novo em vez de trocar de uma vez. A marca é a parte nova `indicator` (`classNames.indicator`, `data-slot="button-toggle-indicator"`); no servidor e antes da medida o item desenha o próprio relevo, e no movimento reduzido a troca é imediata.
- aa7b904: `Button`: tamanho `xl` (56px no toque, 48px a partir de `sm`), para a chamada principal de uma página de apresentação ou de entrada. Vale também por breakpoint (`size={{ base: "lg", md: "xl" }}`).
- f7bd492: `Card` clicável com quadro sobe 2px com sombra no hover, afunda ao pressionar e aproxima a mídia de leve (utilitário `motion-lift`); no toque e no movimento reduzido, só as cores trocam.
- 644be1e: `Carousel`: carrossel com gesto, setas (por cima ou na linha de baixo), pontos ou contador, laço, vários slides por vez por breakpoint (com fração para o próximo espiar) e troca automática com pausa; `useCarousel()` deixa o conteúdo do slide avançar, voltar e pausar. Ícones novos `play` e `pause` em `KitIcons`.
- 38b8edf: Peças novas `BarChart`, `LineChart` e `DonutChart`: os gráficos do painel (receita por mês, pedidos por status, participação por categoria), em SVG do kit, sem dependência nova. Eixos formatados pelo `locale`, cores dos tons do kit, legenda que mostra e esconde séries, dica no ponteiro e no teclado, estados de carregando e vazio, e a tabela de dados equivalente para o leitor de tela.
- 99cadd6: Campo novo `ColorField` (`type: "color"` no `FormBuilder`): a cor digitada em hex, `rgb()` ou `hsl()` ou escolhida no painel, com área de saturação e brilho, trilho de matiz, opacidade (`alpha`), paleta (`swatches`, `swatchesOnly`) e conta-gotas onde o navegador oferece. Helpers novos `parseColor`, `formatColor` e `colorContrast`.
- f7bd492: Peça nova `CopyButton`: copia um texto e confirma no próprio botão, só ícone ou com rótulo.
- f7bd492: Peça nova `Divider`: fio deitado ou em pé, contínuo ou tracejado, com rótulo opcional no meio.
- c423e7b: Peça nova `ErrorPage`: a tela inteira de um estado do app (404, sem acesso, falha do servidor, sem conexão, manutenção). `<ErrorPage status={404} />` já sai com título, descrição e "Voltar ao início" das mensagens do kit; `error` lê o tipo e o detalhe de um erro capturado, `code` mostra o número grande, `onRetry` liga o "Tentar de novo" e `actions`, `media` e `children` trocam o resto.
- 608f0d9: Campo do `FormBuilder`: `required` na config, fixo ou por condição (`(values) => boolean | string`, como o `show`). Quando vale, o campo ganha o `aria-required` e a marca do rótulo (com `requiredMark` ligado), e o envio reprova o vazio com a mensagem dada ou a do kit, sem `superRefine` no schema. No `FormSections`, liga a marca.
- 3cded4a: Peças novas de página de apresentação. `Footer`: o rodapé do site, com a marca, as colunas de links (o que sai do site abre em nova aba, com aviso ao leitor de tela), as redes sociais e a faixa de baixo com os direitos e os links legais; forma `columns` ou `simple` e fundo `plain`, `muted` ou `inverse`. `CallToAction`: a faixa de chamada final, com ações em `ActionConfig`, painel ou faixa de ponta a ponta, cores `neutral`, `primary` e `inverse`, forma centrada ou dividida com mídia e os desenhos de fundo do `Hero`.
- 650b80c: Formulário: o erro do `onSubmit` que traz o detalhe do servidor (`error.detail` ou `error.problem.detail`) mostra esse detalhe no topo, como o `QueryState` e a confirmação, sem `try/catch` no app.
- 60aeefb: Layout: `Grid` (colunas que se ajustam à largura mínima do item, sem breakpoint) e `Section` (faixa de página com rótulo, título, descrição, ações e fundo).
- 3cd311b: `ChipGroup` e `ButtonToggle`: o item aceita `count`, a contagem ao lado do rótulo (como nas `Tabs`), com a parte `count` em `classNames`.
- f7bd492: Atalhos de teclado: peça `Kbd` (`keys="mod+k"` vira ⌘K no Mac e Ctrl K no resto), hook `useShortcut` e os helpers `shortcutKeys`, `matchShortcut`, `parseShortcut` e `isApplePlatform`.
- 60aeefb: Blocos de página de apresentação: `Hero` (centrado ou lado a lado, com fundo em malha, pontos ou clarão), `Feature`, `PricingCard`, `Testimonial` e `Marquee`, mais os papéis de texto `text-hero`, `text-section` e `text-lead` e os fundos `bg-pattern-grid`, `bg-pattern-dots` e `bg-pattern-glow`.
- 99cadd6: Peça nova `Lightbox`: a imagem em tela cheia, sozinha ou em galeria, com setas, gesto, teclado, contador e legenda. A `Image` ganhou `zoom` (com `zoomSrc` e `caption`), e o `LightboxGroup` liga várias imagens com `zoom` numa galeria só. A galeria é baixada na primeira abertura.
- 2a963c1: `createLinkRenderer(Link, opções)` (em `helpers`): cria o `linkRenderer` do `KitProvider` a partir do `Link` do router, sem escrever a função à mão. Destino interno vai pelo `Link` e o externo fica num `<a>` comum; `router` aceita `"react-router"` (padrão), `"next"` e `"tanstack"` (parte o destino em `to`, `search` e `hash`), e `linkProps(href)` cobre outro router ou rota tipada. `splitHref(href)` parte um destino interno em caminho, busca e âncora.
- f7bd492: `Metric`: `animate` faz o número contar até o valor quando ele muda (ou já na entrada, com `from`), e o hook `useCountUp` faz o mesmo em qualquer número.
- 5a3c49f: `Metric`: `sparkline` desenha a série sob o número, na cor da variação, e `size="lg"` dá o número de destaque de um painel.
- b3b894b: `openFormDialog(opções)`: abre um `FormDialog` sem estado no app e resolve com os valores enviados, ou `undefined` se a pessoa cancelar. É o `confirm()` dos formulários: serve ao `onSelect` de uma ação, a um atalho, a qualquer função. O `FormDialog` ganhou `onOpenChangeComplete`.
- 31ee4b0: `Page`: `eyebrow`, a linha curta acima do título (a categoria ou o tipo do que está aberto), e `back`, o link de voltar da página de detalhe (`back="/pedidos"` ou `back={{ href, label }}`), pelo `linkRenderer` do `KitProvider`.
- 0b3ff53: Peças novas `Person` (a pessoa em linha: avatar, nome e linha de apoio, com `layout` vertical para cartão de perfil, `href`, `badge`, `meta` e esqueleto) e `UserMenu` (o menu da conta para a `AppBar` e o rodapé da `Drawer`: avatar ou pessoa inteira como gatilho, cabeçalho da pessoa, `sections` e `actions` em `ActionConfig`).
- 9336a9a: `QueryState`: `filtered` troca o vazio pelo de busca sem resultado (`emptyFiltered`, com "Limpar filtros" quando há `onClearFilters`), e `refreshing="fade"` esmaece o conteúdo durante a nova busca no lugar da marca "Atualizando" (`"none"` não mostra nada). `emptyFiltered` e `refreshing` aceitam padrão pelo `KitDefaults`.
- 60aeefb: Peça nova `Rating`: nota em estrelas, para escolher (grupo de opções, com teclado) ou só mostrar, com fração. Ícone novo `star`.
- 5a3c49f: Tempo relativo: peça `RelativeTime` ("há 5 minutos", atualizada sozinha, com a data completa na dica), `formatRelative` em `helpers` e no `useFormat`, e o hook `useNow`.
- 5a3c49f: Peça nova `Reveal`: conteúdo que entra com movimento quando a rolagem chega nele (sobe, aparece, cresce ou ganha foco), com cascata entre os filhos e sem esconder nada no HTML do servidor.
- b382438: `SaveBar`: depois de um salvar que deu certo, confirma "Alterações salvas" por `Timing.success` antes de sair; `persistent` a mantém à vista sem alteração pendente; com `dirty`, o navegador pergunta antes de fechar ou recarregar a aba (`warnOnUnload={false}` desliga). Helper novo `useUnsavedChanges(dirty)`: o mesmo aviso do navegador e `confirmLeave()`, a confirmação do kit para ligar ao bloqueador do roteador.
- 6139768: Helper novo `useSingleValue(valor, setValor)`: a seleção única em valor simples para o `ButtonToggle` e o `ChipGroup`, com o `value` e o `onValueChange` prontos para espalhar (sem a lista de um item só). `Metric` e a coluna `number` da `DataTable` aceitam `currency` própria; na coluna, também por linha (`currency: (row) => row.currency`).
- 5a3c49f: `Skeleton`: a prop `count` desenha vários blocos iguais de uma vez (`<Skeleton count={6} className="h-18" />`).
- 58fc2ab: `Skeleton`: presets `metric` (a caixa da `Metric`, com `delta`, `sparkline`, `size` e `layout`) e `form` (`fields` pares de rótulo e campo, `columns` por linha a partir de `md` e `actions` botões).
- 3cd311b: `Skeleton`: `animation="shimmer"` troca o pulso por um brilho que atravessa as formas (também pelo `KitDefaults`).
- 5a3c49f: Peça nova `Sparkline`: gráfico pequeno de tendência em linha, área ou barras, na largura do contêiner, com resumo da série para o leitor de tela.
- 38b8edf: `SplitLayout`: `resizable` liga a alça que redimensiona a lateral (mouse, toque e teclado, com `asideMinSize` e `asideMaxSize`), `collapsible` a recolhe e mostra (pelo botão da divisa ou pelo conteúdo, com `useSplitLayout()`), e `storageKey` lembra os dois entre visitas. Sem essas props, a peça segue como era.
- 3cd311b: Peça nova `StatusDot`: ponto de estado com rótulo (visível ou só lido) e pulso opcional para o que acontece agora.
- 3cded4a: Dois campos novos, soltos ou no `FormBuilder`. `TagsField` (`type: "tags"`): lista de textos livres em `string[]`, com Enter, vírgula e colar criando etiquetas, `suggestions`, `allowCustom`, `max`, `unique`, `separators`, `transform` e `validate`. `TimeField` (`type: "time"`): hora do dia no texto `"HH:mm"` em 24 horas, digitada com máscara ou escolhida na lista de horários (`step`, `min`, `max`), no relógio do `locale` ou do `hourCycle`, com `seconds`.
- 5a3c49f: `TextareaField`: `submitOnEnter` faz o Enter enviar (o formulário em volta ou uma função) e o Shift+Enter quebrar a linha, sem enviar na composição de teclado (IME).
- f7bd492: Peça nova `ThemeToggle` (claro, escuro e, no modo `cycle`, o tema do aparelho) e troca de tema com transição de página: `setTheme(tema, { transition: "fade" | "circle" })`. Ícones novos `themeLight`, `themeDark` e `themeSystem`.
- 60aeefb: Peça nova `Timeline`: acontecimentos ligados por uma linha, com ponto atual, etapas pendentes, ícone e conteúdo livre.
- 38b8edf: Peça nova `Tour`: o passeio guiado de boas-vindas, com o alvo de cada passo em destaque, cartão que troca de lado quando não cabe (e vira folha em tela estreita), teclado, anúncio ao leitor de tela e `storageKey` para só abrir sozinho na primeira visita.
- 99cadd6: Peça nova `TreeView`: árvore de itens aninhados com abrir e fechar, seleção (um, vários ou caixa com pai em traço), filhos sob demanda (`loadChildren`), navegação por `href`, busca que filtra e destaca (`query`), linhas-guia e o teclado do padrão de árvore.
- 5a3c49f: Helper novo `useHydrated`: diz se o navegador já assumiu a página, para o que só existe no cliente.

### Patch Changes

- d47bb73: Correções do backlog de uso: a caixa (`Dialog` com `mobile="dialog"`) aberta de dentro de outro diálogo ou do bottom sheet fecha ao tocar fora; o `Dialog` aberto por toque pelo `trigger` do kit ou por `open` controlado põe o foco no diálogo, não no primeiro campo (o teclado do celular não sobe sozinho); o `ref` do `SearchField` e do `AutocompleteField` é o campo visível, não o input escondido; o `icon` da opção volta a aparecer nos campos de escolha (se perdia na leitura das `options`), inclusive no `RadioField` em cartões; no `SwitchField`, a área de toque extra do interruptor não vaza mais da linha.
- 643df41: `Carousel`: com `align="center"`, o primeiro e o último slide também param no meio (antes ficavam presos às pontas da rolagem quando `slidesPerView` deixava os vizinhos espiarem).
- 6f2c7c9: Campos com máscara: digitar um caractere fixo da máscara (o traço do CEP, o ponto do CPF, a barra da data) funciona. Antes ele sumia do campo de texto.

## 0.4.0

### Minor Changes

- 282824e: `SearchField`: `backdrop="content"` escurece e desfoca só o conteúdo do `AppShell` com o painel aberto; `removable` no item e `onItemRemove` tiram uma sugestão da lista (o X da linha ou a tecla Delete); `emptyText` troca o texto do painel sem sugestões. Novas partes `remove` e `backdrop`. `AppShell`: o `main` isola o `z-index` da página, que não passa mais por cima das barras.

## 0.3.0

### Minor Changes

- 2692ac4: `Button`: a altura do tamanho `md` e do `size="icon"` segue a densidade (`--density-control-height`): com `data-density="comfortable"` ou `data-kit-density` o botão cresce sem classe à mão. Na densidade padrão, nada muda (44px no celular, 36px na mesa).
- 28550b3: `ButtonToggle`: `block` (booleano ou por breakpoint, como no `Button`) dá largura toda com os itens iguais; a parte `pressed` de `classNames` estiliza só o item marcado; o trilho segue o raio da moldura (`rounded`); prop do `Button` que o grupo não tem (`size`, `fullWidth`, `loading`) avisa em dev e não vai mais ao DOM.
- 2063e6f: `Dialog`: `closable` aceita valor por breakpoint (`closable={{ mobile: false }}` tira o X só no celular, também pela chave `Dialog` do `KitDefaults`). Resolvido por CSS: o X fica montado e some, e o respiro do cabeçalho some junto; segue a tela ou, com `breakpointsOf="container"`, a caixa. Esc, clique fora e gesto não mudam.
- 1b26d98: `Drawer` e `NavList`: `itemRounded` define o raio dos itens (fundo do ativo e do hover), também pelas chaves `Drawer` e `NavList` do `KitDefaults`. `Drawer`: `closable` aceita valor por breakpoint (`closable={{ mobile: false }}`), resolvido por CSS; sem `header`, a linha do topo some junto com o X.
- 0048e66: Drawer: arrastar na tela abre a temporária (`swipeToOpen`), ligado por padrão no celular do `AppShell`, com distância da borda configurável (`edgeOffset`) para não brigar com o "voltar" do sistema.

  Drawer: depois de abrir arrastando, um toque fora fecha a drawer (o soltar do gesto não conta mais como toque, e o fundo de uma drawer aberta não inicia outro arrasto).

- e89c695: Contrato de peça em todas as peças.

  - `slotProps` nas peças que desenham outra peça do kit, com o mapa em `<Nome>SlotProps` e a precedência instância > `slotProps` da peça nos `KitDefaults` > padrão da peça > chave da subpeça nos `KitDefaults` > padrão da subpeça (`className` e `classNames` somam em todas as camadas):
    - `ActionBar` (`primaryButton`, `button`, `overflowMenu`), `ActionMenu` (`popup`), `Button` e `ButtonToggle` (`tooltip`), `Tabs` (`scrollButton`, `tooltip`), `Stepper` (`tooltip`);
    - `Card` (`progress`), `ChipGroup` (`chip`), `CodeBlock` (`copy`), `Markdown` (`codeBlock`), `TruncatedText` (`tooltip`), `Metric` (`link`);
    - `DataTable` (`pagination`, `actionMenu`, `bulkBar`, `statusChip`, `truncatedText`, `tableFilters`, `progress`, `queryState`), `List` (`end`, além de `queryState` e `actionMenu`), `TableFilters` (`card`, `dialog`, `chip`, `clearButton`);
    - `Confirmation` e `confirm()` (`dialog`, `confirmButton`, `cancelButton`, `alert`), `CommandPalette` (`listItem`), `Page` (`actionBar`);
    - `FormBuilder` e `FormSections` (`card`, `repeatItemCard`, `submitButton`, `saveErrorAlert`, `loadErrorAlert`), `FormDialog` (as do formulário e `dialog`, `stepper`, `cancelButton`);
    - campos: `popover` (os demais erros) em todos; `listItem` no `select` e no `autocomplete`; `chip` no `autocomplete`. Valem também nas chaves `Field`, `SelectField` e `AutocompleteField` dos `KitDefaults`.
  - Rótulo em `ReactNode` com `textValue` (o nome acessível e o texto de busca quando o rótulo é nó) em `ActionConfig`, `TabConfig`, `BreadcrumbConfig`, `ButtonToggleItem`, `ChipGroupItem`, `FieldOption`, `CommandGroupConfig`, `Metric` e no `header` da `Column`. Rótulo em nó sem `textValue` onde o texto é preciso avisa no console em dev.
  - `itemProps` (props e eventos por item, com o estado) em `Tabs`, `Breadcrumbs`, `ButtonToggle`, `ChipGroup`, `ActionMenu`, `ActionBar`, `ContextMenu` e `CommandPalette`; `rowProps` na `DataTable`, na linha e no cartão.
  - `renderItem` (`FieldOptionState`) no `select`, no `radio` e no `checkbox`; `FieldOption` ganha `icon`, `description` em nó e `disabled` com motivo. O `select`, o `autocomplete` e o `date` aceitam `defaultOpen`.
  - `disabled` com motivo (`boolean | string`) nas abas, nas etapas e nas opções de campo: o item segue focável, mostra o motivo numa dica e não é escolhido.
  - A `CommandPalette` desenha o comando `destructive` no tom de erro, com ícone de alerta, no fim do grupo; ganha `slots.empty`, `slots.footer` e `classNames.groupHeading`.
  - `DataTable`: `headerClassName`, `cellClassName` (texto ou função da linha) e `hint` (o "?" com a explicação) na coluna, e `slots.headerCell` para o desenho de todo cabeçalho, com o botão de ordenar do kit em volta.
  - `List`: `scrollRoot` (o rolador quando não é o `main` da casca), `slots.end` (troca o fim da rolagem infinita, com `retry`, `hasMore` e o `renderDefault`) e `slotProps.end`. `KitDefaults.List` aceita `slots`.
  - `toast.custom(render, options)`: o conteúdo todo do app, com a posição, o tempo, a pilha, o gesto e o anúncio do kit.
  - `Page`: `slots.header` troca o cabeçalho inteiro (`renderDefault`, `renderActions`, `stuck`), mantendo o preso no topo, a medida e a `saveBar`.
  - Props nativas e `ref` na raiz de `DataTable`, `Tabs`, `Metric` (no `dl`), `CommandPalette`, `ContextMenu`, `ActionBar`, `Chip`, `Markdown`, `CodeBlock`, `Alert`, `Progress`, `QueryState`, `Confirmation`, `Popover`, `Tooltip`, `FormBuilder`, `FormSections`, `FormDialog` (na caixa) e `TableFilters`. `ActionMenu` e `ContextMenu` ganham `open`, `defaultOpen` e `onOpenChange`.
  - `Parts` e `States` completos em todas as peças, com partes novas (o indicador das `Tabs`, o ícone da `Metric`, o fechar da `Drawer`, as do `Stepper`, do `FormBuilder`, dos campos, da `DataTable` e do `Markdown`) e os `data-*` de estado que as peças já emitiam (`data-variant` e `data-color` em `Button`, `Chip`, `ButtonToggle`, `ActionBar` e `Card`; `data-location` e `data-mode` da `Drawer`; `data-stuck` da `Page`; entre outros). `formDialogParts` é novo.
  - Partes novas: `listFrame` nas `Tabs` (a moldura da lista com os botões de rolar); `close` da `CommandPalette` com `data-slot` próprio; o ícone do `Alert` e do `Toast` com o `data-slot` da parte `icon`. O `classNames.groupHeading` da `CommandPalette` recebe o recuo do título (o visual padrão não muda).
  - `Progress`: `label` em `ReactNode` com `textValue` (o nome acessível da barra).
  - `ListItemActionMenuProps`, `ActionButtonSlotProps` e `ReasonTooltipProps` saem pela raiz (os tipos públicos que os citam passam a ser nomeáveis).
  - Ícone de papel novo `hint` (a ajuda da coluna).
  - O primitivo `primitives/tabs` passa a ser do kit (não segue mais a cópia do shadcn) e o `TabsList` ganha `indicatorClassName`.

  Tipos alargados (quem só escreve não muda; quem lê o campo precisa ajustar):

  - `label` de `ActionConfig`, `TabConfig`, `BreadcrumbConfig`, `ButtonToggleItem`, `ChipGroupItem`, `FieldOption`, `CommandGroupConfig` e `Metric` e `Progress`, `Column.header` e `FieldOption.description` passam de `string` a `ReactNode`. Para ler o texto: `textValue ?? (typeof label === "string" ? label : "")`.
  - `disabled` de `TabConfig`, `StepConfig` e `FieldOption` passa de `boolean` a `boolean | string`: para um atributo booleano, `Boolean(x.disabled)`.
  - `AutocompleteItemState` vira alias de `FieldOptionState` (ganha `disabled`).
  - As props nativas na raiz entram por `Omit` das chaves próprias. Quem estende essas interfaces com uma prop de mesmo nome de um atributo nativo pode colidir.

  Quebra:

  - O `data-slot` é interno (o público é o `classNames`) e passa a levar o prefixo da raiz. Seletor `[data-slot=…]` no CSS ou no teste do app deve virar `classNames`, `data-testid` ou o papel acessível. Renomeados:
    - `ActionMenu`: `dropdown-menu-content`, `-item` e `-separator` → `action-menu-popup`, `-item` e `-separator`; `ContextMenu`: `context-menu-trigger` → `context-menu`, `context-menu-content` → `context-menu-popup`, e os itens e separadores do menu → `context-menu-*`;
    - `Tabs`: `tabs-trigger` → `tabs-tab`, `tabs-content` → `tabs-panel`;
    - `Breadcrumbs`: `breadcrumb` → `breadcrumbs`, `breadcrumb-list`, `-item`, `-separator`, `-ellipsis` e `-link` → `breadcrumbs-*`, `breadcrumb-page` → `breadcrumbs-current`;
    - `CommandPalette`: `command-input`, `-list`, `-empty`, `-group` e `-item` → `command-palette-*`;
    - campos: `field-description` → `field-hint`; no `select`, `select-content` e `select-item` → `select-field-popup` e `select-field-option`; no `autocomplete`, `combobox-content`, `-item` e `-empty` → `autocomplete-field-popup`, `-option` e `-empty`; no `DateField`, `popover-content` → `date-field-popup`; no `OtpField`, `field-box` → `otp-field-cell`;
    - `Dialog`: `dialog-content` (e `drawer-popup` no sheet) → `dialog`; no sheet, `drawer-header`, `-title`, `-description`, `-footer` e `-close` → `dialog-*`; `dialog-sheet-handle` → `dialog-handle`; `Popover`: `popover-content` → `popover`; `Tooltip`: `tooltip-content` → `tooltip`; a raiz da `Confirmation` (e do `confirm()`) → `confirmation`;
    - `CodeBlock`: `code-block-copy-button` → `code-block-copy`;
    - `Progress` (anel): `progress-ring-indicator` → `progress-indicator`; `QueryState`: `empty`, `empty-header`, `-icon`, `-title`, `-description` e `-content` → `query-state` e `query-state-*`; `Skeleton`: as formas dos presets passam de `skeleton` a `skeleton-block` (a região do preset é `skeleton`);
    - `Page`: o contêiner, `container` → `page-container`.
  - A opção padrão do `select` passa a ser um `ListItem` compacto (o texto longo quebra linha).
  - Props desconhecidas de um campo convencional, antes descartadas, chegam à raiz `Field` (a `ref` segue no controle).
  - As opções lidas por `optionLabel` e `optionValue` trazem o item original em `item`: quem compara a opção inteira (`toEqual`) vê a chave nova.
  - A `CommandPalette` põe o comando destrutivo no fim do grupo e dos recentes.
  - O fechar do `Chip` com texto se chama "Remover <texto>" (antes, "Remover"); o `closeLabel` vence.
  - `confirm()` com `confirmLabel` vazio mostra o `messages.yes` em vez de um botão vazio.
  - Os `data-*` de estado do kit e o `data-slot` na raiz de `Alert`, `Toast`, `SaveBar`, `AppBar`, `AppShell`, `Page`, `NavList`, `BottomNav`, `Confirmation`, `Popover` e `Tooltip` não podem mais ser sobrescritos pelas props do app (antes, um `data-tone`, `data-variant` ou `data-slot` passado pelo app vencia o do kit). O `role` do `Alert` também passa a ser do kit.
  - `itemProps` segue uma base única de chaves que o app não troca em toda peça (`role`, `tabIndex`, `aria-disabled`, `aria-describedby`, `data-slot`, `data-variant`, `data-disabled`), somada ao estado de cada peça: no `Breadcrumbs`, na navegação e nas linhas da `DataTable`, essas chaves vindas do app deixam de valer.
  - O `onClick` do `itemProps` das `Tabs` roda depois da escolha da aba (o `onValueChange` já foi chamado), como nas demais peças.
  - `KitMessages` ganha duas chaves obrigatórias (`columnHint`, `chipCloseNamed`): quem tem catálogo próprio precisa traduzi-las.

- 3690ba9: Fundações do programa Lista: mecanismos públicos que as próximas peças usam.

  - `helpers`: `formatPlural` (e `useFormat().formatPlural`), `useDebouncedValue`, `useDebouncedCallback`, `useAnnounce` e os tipos `PluralForms`, `DebouncedFunction`, `Announce` e `AnnouncePoliteness`.
  - `lib/customization`: `SlotProps` e `mergeSlotProps`, o formato das props de subpeça (`slotProps`); o `KitDefaults` soma `slotProps` subpeça a subpeça.
  - `KitDefaults` ganha a chave `Timing`: os hooks de espera leem `debounce` (padrão 300 ms); `success` (padrão 2000 ms) é o tempo do aviso de sucesso.
  - O `KitProvider` da raiz monta a região viva única do `useAnnounce`.

  Quebra:

  - `CustomizationKey` ganhou `"slotProps"`.
  - `KitFormat` ganhou o membro obrigatório `formatPlural`: quem implementa ou simula `KitFormat` precisa acrescentá-lo.

- 79be7e6: CSP estrita e correções pontuais.

  - CSP: a folha do sonner e a regra de rolagem do Base UI vêm no `theme.css`. O `KitProvider` ganha `nonce` (scripts do Base UI e `KitScript`) e desliga os `<style>` do Base UI. O guia traz a regra do SSR (`style-src-attr 'unsafe-inline'`).
  - `CodeBlock` sem título nem linguagem: as ações voltam a flutuar sobre o código.
  - `DataTable` anuncia "Atualizando" e o `Button` anuncia o sucesso pela região viva única do kit (`useAnnounce`), também quando `success` passa de `undefined` a `true`.
  - Plural nas mensagens ("1 caractere", "1 opção", "1 letra"), por `formatPlural`.
  - `Tabs` rolam só a faixa das abas, nunca a página, e revelam a aba ativa já ao montar.
  - `Markdown`: parte nova `tableFrame`, para onde o `markdownStates` passa a apontar.
  - `Skeleton` `list` e `card` seguem a densidade da subárvore.
  - Contagem da nav formatada pelo `locale`, com teto "99+".
  - `useAppShell().scroll` diz quem rola (`main` ou `document`); `appShellStates` lista o `data-scroll`.

  Quebra:

  - O `KitProvider` monta o `CSPProvider` do Base UI e substitui um montado por fora: passe o `nonce` ao `KitProvider`.
  - A raiz do `CodeBlock` passa a `data-slot="code-block"` (era `kit-code-block`).
  - Os `Skeleton` `list` e `card` mudam de tamanho em subárvore `compact`/`comfortable` (antes fixos no `default`).
  - `minLength`, `minItems`, `maxLength`, `maxItems` e `searchTooShort` das `messages` recebem a contagem como segundo argumento (a troca com `(min) => …` continua compilando); quem chama a função também passa a contagem crua como segundo argumento.
  - `AppShellState` ganhou o campo obrigatório `scroll`: quem monta o estado à mão (testes, stories com `AppShellContext`) precisa passá-lo.
  - O `Button` e a `DataTable` não montam mais `role="status"` próprio: o anúncio sai da região do kit (`[data-kit-announcer]` no `body`).

- 745199c: `List` e Nav: contrato de peça e de item.

  - `List`: composição (`renderItem`, `getItemId` e as peças `ListItem*`: posição, mídia, título, descrição, motivo, `details`, `meta`, `status` e ações), `itemProps` (eventos e `data-*` no `li`, como o preload), `ordered` com `start`, `mediaSize` e `mediaFrame`, `slotProps.queryState` e `slotProps.actionMenu`; props nativas e `ref` na raiz. `title` e `description` aceitam `ReactNode` (com `textValue`), e `disabled` aceita o motivo. `listParts` ganha `list` e as partes do item.
  - `ListItem`: usável sozinho, na forma por props ou composta; dentro da `List` é o próprio `li`.
  - Nav: `label` em `ReactNode` com `textValue`; `onSelect` nos links; ação em qualquer nível, com `badge`, `disabled` (motivo focável) e `mobile`; `mobile` no grupo e `disabled` no grupo; `itemProps` na `NavList`, na `Drawer` e na `BottomNav`, e `navItemProps` no `AppShell`; tipos `NavItemState`, `NavItemDomProps` e `NavItemPropsFn`; `NavList` aceita as props nativas do `nav`.
  - `BottomNav`: desenha ação e grupo `mobile` (o grupo abre um menu para cima), mostra o motivo do desabilitado (mouse, foco e toque) e ganha a parte `submenu`.

  Quebra:

  - A raiz da `List` é uma `div`: o `className` vai nela (antes ia no `ul`) e o esqueleto não o recebe mais; classes de coluna (`max-md:grid-cols-2`) passam a `classNames.list`. O `ul` ganha `role="list"` explícito.
  - `ListProps` virou união (`render` ou `renderItem`): quem estendia `ListProps` estende `ListBaseProps` (a parte comum, exportada).
  - `ListItem` na forma por props: a `media` entra num `ListItemMedia` com `overflow-hidden rounded-md`, que corta selo ou anel que antes transbordava. `classNames.actions` da `List` cai na casa `ListItemActions`, não mais no invólucro interno do menu.
  - Dentro da `List`, o `ListItem` é o próprio `li` (um nível a menos); o `status` é montado uma vez (sem segunda cópia no DOM); sai o `data-media` do `li`; a mídia da config passa a ser o `ListItemMedia`; o `render` ganha o segundo argumento (estado).
  - `ListItem`: `title` passa a opcional; sem o `span` interno do título; grade de 6 colunas (antes 3), sem `gap`; sai o `data-slot="list-item-end"`; o clique nativo da raiz não é exposto (`onClick` é o do botão esticado); `listItemParts` ganha `position`, `details`, `status` e `reason`.
  - Tipos alargados: `ListItemContent.title` e `description` de `string` para `ReactNode` (leia o texto por `textValue`), `disabled` do item de `boolean` para `boolean | string`; o `label` de `NavLink`, `NavChildLink`, `NavGroup`, `NavChildGroup`, `NavAction` e `NavSection` de `string` para `ReactNode`.
  - `NavGroup.children` e `NavChildGroup.children` podem conter `NavAction`: quem itera os filhos assumindo link deve filtrar. `NavChildItem` inclui `NavAction`.
  - `NavItemLabel` ganha `text?` e `NavIconBadge.label` passa a `string | undefined`.
  - O marcador interno da ação da nav mudou de `data-slot="nav-action"` para `nav-list-action`; a `NavList` ganha `data-slot="nav-list"`.
  - `bottomNavParts` ganha `submenu`. A `BottomNav` passa a desenhar ação e grupo `mobile` (antes só link) e o "Mais" conta a sobra de qualquer tipo. O rótulo perde a cópia invisível em negrito: o DOM tem um nó só (seletor ou teste que contava dois muda).
  - A `Drawer` passa o `itemProps` pelo `useNavActive`; `AppShellState` ganha o campo opcional `navItemProps`.

- 33d1009: Casca e rolagem.

  - A geometria da casca vai ao `:root` (`--shell-top`, `--shell-bottom`, `--shell-left`, `--shell-right`, com `scroll-padding`) e ao novo `useShellGeometry()` em `helpers` (`scroller`, `scrollMode`, `insets`, `inShell` e `scrollToTop`).
  - `Toaster`: fica acima da app bar e da `BottomNav` e aceita `position` por breakpoint.
  - Popover, Select, Combobox, Tooltip, menu e menu de contexto não cobrem mais a app bar nem a `BottomNav` (a `collisionPadding` do uso vence). Os seis primitivos viraram camada sobre o shadcn, sem mudar a API.
  - `AppBar`, caixa da `mobileNav`, `BottomNav`, link de pular, raiz do `AppShell` e `Drawer` temporária respeitam a área segura com `viewport-fit=cover`.
  - `AppShell`: `restoreScroll` (padrão `true`, aceita `KitDefaults.AppShell`) restaura o `main` no voltar e no avançar.
  - `DataTable` com `stickyHeader`: altura padrão de 70% da área visível do `main` da casca.
  - `Page` e `Container` com `gutters` definem `--page-gutter`.
  - Novo `useInView` em `helpers`.
  - `List`: rolagem infinita (`hasMore`, `onEndReached`, `loadingMore`, `loadMoreError`, `endLabel`), a parte `end` e `data-loading` e `data-error` nela.
  - `KitProvider`: o que o app põe no `<html>` vale enquanto a config do kit não tem a chave; duas raízes ao mesmo tempo avisam em dev.

  Quebra:

  - O `offset` e o `mobileOffset` do `Toaster` passam a contar a partir da borda livre e somam a casca e a área segura: quem passava um `offset` alto para fugir da `BottomNav` deve baixá-lo.
  - Voltar e avançar no histórico restauram a posição do `main` em vez de ir ao topo (`restoreScroll={false}` volta ao antigo). A troca é sempre instantânea e ignora o `scroll-behavior: smooth` do app. As posições vivem enquanto a casca vive: remontar o `AppShell` por página perde a restauração. Com o documento rolando no celular, o kit não restaura.
  - `BOTTOM_NAV_INSET` sai da raiz do pacote: use `var(--shell-bottom)`.
  - `DataTable` com `stickyHeader`: a altura padrão passa a 70% da área visível do `main` da casca (fora da casca, 70dvh).
  - `KitMessages` ganha três chaves obrigatórias (`loadingMore`, `loadMoreFailed`, `listEnd`): quem tem catálogo próprio precisa traduzi-las.
  - Dois `KitProvider` raiz ao mesmo tempo passam a avisar no console em desenvolvimento.

- 2655ff7: Estados e semântica: vazio e erro por tipo, nível de título, cada conteúdo montado uma vez e tipos que seguem o elemento.

  - `EmptyState` novo: vazio sem `query` (ícone, título em `ReactNode`, descrição, ação, `children`), com `frame` (`none`, `solid`, `dashed`; sem fio dentro de `Card`), `headingLevel`, `classNames` por parte, `emptyStateParts`, `emptyStateStates` e a chave `EmptyState` no `KitDefaults`.
  - `QueryState` desenha o vazio, o erro e o sem acesso pelo `EmptyState`. Erro por tipo da falha (offline, rede, sessão expirada, sem acesso, não encontrado, servidor): título, dica, ícone e "Tentar de novo" só onde tentar de novo resolve. Props novas `error` (config ou função do `ErrorInfo`; `null` tira a parte, e uma `error.action` com `show: false` devolve o "Tentar de novo"), `frame` e `headingLevel`; partes `state` e `content`; `queryStateStates` com `data-error-kind` e `data-frame`. `List` e `DataTable` repassam o `error` pelo `slotProps.queryState`.
  - `errorKind`/`ErrorKind` em `helpers`; tipo `HeadingLevel` (1–6) no vocabulário; mensagens e ícones (`offline`, `notFound`) dos tipos de erro; `navItemCount` nas mensagens.
  - `headingLevel` em `Dialog` (caixa e sheet), `Popover`, `Page`/`PageHeader`, `Alert` e `Toast` (também na chave `Toast` do `KitDefaults`); no `Card`, de 1 a 6 (alarga o 2–4 de antes).
  - `DataTable` no cartão: ordenar por botões na barra do cartão (crescente, decrescente, sem ordem), com "marcar a página" na mesma barra, também no esqueleto da primeira carga.
  - `BottomNav`: `shortLabel` em `NavLink`, `NavGroup` e `NavAction` (rótulo curto na barra e na inicial do rail) e `more` (padrão `true`; também em `KitDefaults.BottomNav`) para tirar o "Mais".
  - `Drawer` `end` com largura própria pelo token `--drawer-end-width` (cai na `--drawer-width`); a temporária mantém a largura do sheet.
  - `Chip`: `disabled` do clicável aceita o motivo em texto (focável, dica no mouse, foco e toque), `slotProps.tooltip`, também na chave `Chip` do `KitDefaults`.
  - `Button` com `href` e `target="_blank"` soma `noopener noreferrer` ao `rel` dado, sem repetir.

  Quebra:

  - `KitMessages` ganha `offlineTitle`, `offlineHint`, `networkErrorHint`, `serverErrorHint`, `sessionExpiredTitle`, `sessionExpiredHint`, `notFoundTitle`, `notFoundHint` e `navItemCount`; `sortAscending(column)`/`sortDescending(column)` viram `sortedAscending`/`sortedDescending` (strings só com a ordem); sai `noSort`. Só quebra quem tipa um catálogo completo ou passava as chaves antigas: o `messages` é parcial; num idioma sem catálogo, os textos novos saem em pt-BR até traduzir.
  - `KitIconName` ganha `offline` e `notFound`: só quebra quem tipa o mapa completo; o `icons` é parcial.
  - Vazio e erro: perdem o fio tracejado (fio cheio fora de cartão; sem fio e sem recuo lateral dentro); título no papel `text-title` e descrição `text-meta`; um corpo interno (`empty-state-body`) leva o recuo, e as partes internas trocam o `data-slot` `query-state-*` por `empty-state-*`. O "Tentar de novo" e a ação do app no erro ficam com contorno neutro (a ação do app era `flat primary`); a `destructive` mantém o tom, mas um `slotProps.action.color` do `KitDefaults` vence o `destructive`.
  - Erro: 401, 404 e as falhas de rede, offline e servidor ganham título e dica próprios; 401 e 404 deixam de oferecer "Tentar de novo". O `errorMessage` fica `@deprecated` e troca só o título genérico (rede, servidor e desconhecido).
  - Tipos do `QueryState`: `EmptyConfig` vira `Pick<EmptyStateProps, …>` (`title` e `description` em `ReactNode`; quem lia `.title` como `string` ajusta); `QueryStateSlots.error` recebe `kind`; `queryStateParts` ganha `state` e `content` (a ordem muda).
  - `description` em `div`, não em `p`: `Dialog` (caixa e sheet), `Popover`, `PageHeader` e a dica (`hint`) dos campos.
  - `DataTable` no cartão: sai a parte `cardLabel` (o rótulo da célula é um pseudo-elemento, estilizado por `table-card:before:` no `classNames.cell` ou no `cellClassName`) e o rótulo é só texto (`header` em nó, `slots.headerCell` e `headerClassName` não chegam a ele). `cardSort` passa a ser o `<thead>`, que vale também na tabela larga (a classe só do cartão leva a variante `table-card:`); `cardSelectAll` é o `<label>` da caixa do cabeçalho. Sai o seletor de ordem, com a opção "Sem ordenação"; a ordem por coluna escondida continua valendo, mas não aparece no cartão. A barra do cartão não é linha de cabeçalho para o leitor de tela (`role="none"`/`group`, sem `aria-sort`), e o botão de ordenar de coluna ordenada se chama "Cliente, crescente".
  - `Pagination`: o resumo ("Página X de Y") fica sempre montado e passa de `display: none` a `sr-only` com a janela de números à vista; quem o mostrava com `sm:block` em `classNames.summary` soma `sm:not-sr-only`.
  - Nav (`BottomNav`, `NavList`, `AppBar` e flyout): o nome acessível do item vem do conteúdo do rótulo mais a contagem ("Pedidos, 3 pendentes"), e não mais do `textValue`; o rótulo aparece uma vez só no DOM. O aviso de `textValue` ausente deixa de sair na `AppBar` e no flyout. No rail recolhido nada muda.
  - Rótulo da `BottomNav`: quebra só entre palavras, e a palavra que não cabe corta com "…" (antes partia no meio); em nó, o WebKit corta seco. Cada palavra é um elemento: `getByText("Notas fiscais")` sobre a barra deixa de casar (use `getByRole("link", { name: … })`).
  - `Button`: `ButtonProps` é só a forma de botão e o novo `ButtonLinkProps` é a de link (`href: string`, props e `ref` de `<a>`, sem `type`, `form` e `formAction`); sem `href`, `target`, `download`, `hrefLang` e `referrerPolicy` não compilam. Repassar um `href` opcional (`string | undefined`) não compila: use um ramo por elemento (`href === undefined ? <Button …/> : <Button … href={href} />`). Desabilitado ou carregando, o link desenha `<button>`, e é ele que o `ref` recebe.
  - `Chip` tipa as props pelo elemento (estático `span`, `onClick` `button`, `href` `a`) e ganha o `ref` de cada um; props de `<a>` só no link e de formulário só no botão. O link desabilitado é um `span` sem as props de `<a>`.
  - `Card` e `Drawer`: props e `ref` de `HTMLElement` (o `Card` declarava `div`); na `Drawer` temporária, vão ao painel do sheet.

- f717e8d: Busca: `SearchField`, variante sublinhada e cabeçalho e rodapé no painel.

  - Novo: `SearchField` (e `type: "search"` no `FormBuilder`), a busca de texto livre com sugestões. Enter sem sugestão destacada chama `onSubmit(texto)` (no `FormBuilder`, envia o formulário); a sugestão com `href` é o link, sem `href` vai ao `onSelect(item)` e, sem `onSelect`, preenche o campo e busca. O texto digitado nunca é reescrito ao fechar o painel. Com `onQueryChange` depois da pausa na digitação (`debounce`, padrão `KitDefaults.SearchField.debounce`, 250 ms), `loading`, `clearable` ligado, a lupa de padrão, grupos (`group`), `media`, `description`, `disabled` com motivo, `filter` (o kit filtra sem caixa nem acento), `renderItem`, `itemProps`, `render` (o registro do app vira a sugestão), `popupHeader`/`popupFooter`, `open`/`defaultOpen`/`onOpenChange` e `openOnFocus`. Tipos `SearchItem`, `SearchItemState`, `SearchItemNativeProps`, `FieldPopupControls`, `FieldPopupContent` e `SearchFieldSlotProps`; `searchFieldParts` (com `media`, a casa de 32px da mídia) e `searchFieldStates` (`data-open` na moldura).
  - Novo: `Highlight` (o termo em destaque, sem caixa nem acento, na cor de destaque de texto do tema, `--text-highlight`) e `highlightMatch` em `helpers` (os trechos, para outro desenho); tipos `HighlightProps` e `HighlightSegment`, `highlightParts`. As sugestões do `SearchField` já destacam o termo.
  - Novo: as chaves `KitDefaults.Highlight` (`className`, `classNames`) e `KitDefaults.SearchField` (`className`, `classNames`, `slotProps` e `debounce`).
  - Novo: `variant="underlined"` em todo campo com moldura (texto, número, moeda, senha, select, autocomplete, data, busca e as casas do código): só o fio de baixo, que engrossa no foco, fica tracejado no `readonly` e vermelho no erro. `rounded` não vale nele (aviso em dev).
  - `AutocompleteField`: `popupHeader` e `popupFooter` (nó ou função de `{ value, close, clear, focusInput }`), fixos em volta da lista e no Tab depois do campo. O painel passa a se ancorar na moldura inteira (com o ícone e o Limpar), ficando um pouco mais largo com `prependIcon`.
  - A moldura dos campos (`FieldBox`) aceita `ref` e expõe `data-open` com o painel aberto, no `SearchField` e no `AutocompleteField` (listado em `searchFieldStates` e `autocompleteFieldStates`).
  - `AutocompleteField` e `SearchField`: o `close` que o `popupHeader`/`popupFooter` em função recebe devolve o foco ao input também no clique que não foca o botão (Safari), sem reabrir o painel com `openOnFocus`.

  Quebra:

  - `KitMessages` ganha duas chaves obrigatórias (`searchNoSuggestions`, `suggestionCount`). Só quebra quem tipa um catálogo completo como `KitMessages`: o `messages` do provider é parcial, e num idioma sem catálogo os dois textos saem em pt-BR até traduzir.
  - `FieldVariant` ganha `"underlined"`: um `switch` exaustivo sobre ela precisa do caso novo.
  - `FieldType` (o `type` de `FieldConfig`) ganha `"search"`: um `switch` ou um `Record<FieldType, …>` exaustivo precisa do caso novo.
  - `autocompleteFieldParts` ganha `popupHeader` e `popupFooter`; quem percorre a lista vê as duas partes a mais.

- 5dbf468: Peças novas: `Avatar`, `AvatarGroup` e `Image`; capa na `List`, `size` no `Chip`, navegação em linha na `AppBar`, `banner` no `AppShell` e plural no `Metric`.

  - Novo: `Avatar`, a foto de uma pessoa ou marca. Sem imagem, enquanto ela carrega ou se ela falhar, mostra as iniciais do `name` (ou o ícone `user`), lido pelo nome; com `alt=""`, sai do leitor de tela. `size` de `xs` a `2xl` (24 a 128 px, padrão `md`, por breakpoint), `ring` (a marca, um tom ou uma cor livre), `color`, `rounded`, `fallback` e `badge`. Partes `image`, `fallback` e `badge`, `data-fallback` na raiz, `slotProps.image` e a chave `Avatar` no `KitDefaults`; `avatarParts`, `avatarStates` e `avatarResponsiveProps`.
  - Novo: `AvatarGroup`, avatares lado a lado com sobreposição de um quarto do lado e um fio da cor da superfície. Com `max`, os que sobram viram "+N", lido por extenso pela mensagem nova `avatarMore` ("Mais 3 pessoas"), no plural do `formatPlural`. `size` vale para todos (o do avatar vence); a parte `more` e o slot `more` (com `renderDefault`) trocam ou tornam acionável o "+N". Chave `AvatarGroup` no `KitDefaults`; `avatarGroupParts` e `avatarGroupResponsiveProps`.
  - Novo: `Image`, a imagem com a caixa reservada por `aspect` (`auto`, `square`, `video`, `photo`, `portrait`, por breakpoint), sem salto ao carregar. Entra por opacidade, e uma imagem que falha vira a reserva no mesmo tamanho (`fallback`, ícone `image` por padrão), lida pelo `alt`. `fit`, `rounded`, `loading="lazy"` e `decoding="async"` por padrão, as props do `<img>` e `slotProps.image`. Partes `image` e `fallback`, `data-loading` e `data-error` na raiz e a chave `Image` no `KitDefaults`; `imageParts`, `imageStates` e `imageResponsiveProps`.
  - `List`: `cover` no item (na config e no `ListItem` por props) e a peça `ListItemCover` (`size`, tipo `ListCoverSize`). Na grade, a capa vai no topo do cartão, de ponta a ponta, encostada nas bordas de cima em qualquer densidade, e o clique nela abre o item; nas linhas, sem `media`, ela vira a miniatura (pelo `mediaSize`, padrão `lg`). Parte nova `cover` em `listParts` e `listItemParts`. O meta, o carimbo e as ações da linha passam a usar margem lógica (`ms-3`), certa em RTL.
  - `Chip` e `ChipGroup`: `size` (`md` ou `lg`, por breakpoint, também no `KitDefaults`). O `lg` tem a altura do `Button` `lg`, com o rótulo de uma linha no meio: o chip que se toca no celular.
  - `AppBar`: `nav` põe a navegação em linha depois da marca, a partir do breakpoint de celular (abaixo dele some por CSS, sem salto no HTML do servidor). `nav` em `true` lê a `nav` do `AppShell`; uma `NavConfig` própria vence. O ativo sai da rota (`currentPath`) ou do `activeId`, o grupo abre um menu embaixo e, sem espaço, a fila rola com esmaecimento. Novos `activeId`, `navItemProps`, `slotProps.nav` (com `hide`), as partes `nav`, `navItem` e `navMenu` e os tipos `AppBarNavProps` e `AppBarSlotProps`. `brandHref` faz da marca um link para o início, pelo `linkRenderer`.
  - `AppShell`: `banner`, uma faixa sob a `AppBar`, na largura dela e presa com ela quando o documento rola; só existe com conteúdo. No `inset` ganha borda e raio de painel; sob uma `AppBar` `floating` (mesmo embrulhada pelo app), acompanha a pílula, com margens, respiro, borda e raio que o `classNames.banner` anula classe a classe. Parte `banner` em `appShellParts`. A `AppBar` registra a variante resolvida no shell: a região da barra expõe `data-app-bar-variant` (em `appShellStates`), e o `AppShellState` ganha os campos opcionais `mobileBreakpoint`, `appBarVariant` e `setAppBarVariant` (tipo novo `AppShellBarVariant`).
  - `Metric`: o `label` aceita as formas do plural (`{ one: "pedido em aberto", other: "pedidos em aberto" }`), escolhidas pelo `value` pelo `formatPlural`; sem valor ou carregando, vale `other`.
  - Novo em `helpers`: `initials(nome, locale, { max })`, as iniciais da primeira e da última palavra em caixa alta no `locale`, por grafema; e `useOnline()`, se o navegador tem rede (`true` no servidor e antes de hidratar).
  - Ícones: os papéis `user` (a reserva do `Avatar`) e `image` (a da `Image`) em `icons`.

  Quebra:

  - `KitMessages` ganha a chave obrigatória `avatarMore`. Só quebra quem tipa um catálogo completo como `KitMessages` (`satisfies KitMessages`); o `messages` do `KitProvider` é parcial e segue igual. Num idioma sem catálogo embutido, esse texto sai em pt-BR até você traduzi-lo.
  - `KitIconName` ganha `user` e `image`: quem tipa um `Record<KitIconName, …>` completo precisa dos dois. O `icons` do `KitProvider` é parcial e segue igual.
  - `AppBar`: com `brandHref`, a parte `brand` passa a ser um `<a>` (antes, um `div`), e o `classNames.brand` vai para o link. Sem `brandHref`, nada muda.
  - `Chip`: o respiro vertical da densidade passa à variável `--chip-py` (a classe `py-(--density-…)` sai da raiz). Só afeta quem confere ou sobrescreve essa classe interna; para mudar o respiro, troque a variável.
  - `List` em grade: o respiro lateral do cartão passa de `px-4` à variável `--list-card-bleed` (o mesmo valor). Quem troca o respiro por `classNames.item` (`px-6`) deve trocar a variável (`[--list-card-bleed:--spacing(6)]`), senão a capa sai do alinhamento.

- 208997c: Fileira deslizante: `ScrollRow` e o mecanismo único de rolagem lateral.

  - Novo: `ScrollRow` e `ScrollRowItem`, a fileira que rola na horizontal para chips, avatares, cards e capas. Setas sobrepostas às pontas, por breakpoint (`arrows`: `auto`, `always`, `never`; padrão `{ mobile: "never" }` sobre `auto`), gesto ou só setas (`swipe`, com arraste do mouse), passo de uma página alinhada a um item ou de um item (`step`), `snap`, item ativo centralizado (`centerActive`), sangria até a margem da página (`bleed`) e `gap` por breakpoint. Seleção opcional (`value`/`defaultValue`/`onValueChange`, marcada pelo `select()` do item), com foco itinerante: uma parada de Tab e as setas do teclado entre os itens (invertidas em RTL). O item ativo (o marcado, ou o link com `aria-current`) entra à vista na montagem, a cada troca e quando a largura muda. Com `arrows="always"`, a lista recua a largura da seta nas pontas, para a seta fixa não cobrir o primeiro e o último item. Customização por `classNames` (`viewport`, `list`, `item`, `scrollButton`), `slotProps.scrollButton`, `slots.scrollButton` (com `renderDefault`) e `KitDefaults.ScrollRow`; `scrollRowParts`, `scrollRowStates` e `scrollRowResponsiveProps`.
  - Novo: `useScrollRegion` em `helpers`, para toda faixa que rola: mede as pontas (`data-scroll-start`/`data-scroll-end`), esmaece, dá um passo no sentido da leitura (RTL incluso), traz um item à vista rolando só a região e vira parada de Tab quando rola sem nada focável dentro.
  - Esmaecimento único: o `scroll-fade-x`/`scroll-fade-y` com o token `--scroll-fade-size` (24px) em todo o kit. Ele abre aos poucos ao rolar e fica certo em RTL; nos primitivos `CodeBlock`, `Attachment` e `MessageScroller`, passa de até 40px para 24px.
  - `Tabs`, `ButtonToggle`, `Stepper`, a tabela do `Markdown` e o corpo do `Dialog` usam o mesmo mecanismo, sem mudar a API. As setas das `Tabs` rolam até o limite de uma aba (não mais 80% da largura), espelham em RTL e a aba ativa entra à vista já na montagem, sem rolar a página e sem animar; o marcado do `ButtonToggle` e a etapa atual do `Stepper` também entram à vista sem animar na montagem. A rolagem pelas setas é suave, exceto com movimento reduzido. Novos `data-scroll-start`/`data-scroll-end` na `list` das `Tabs` e no `track` do `ButtonToggle`, listados em `tabsStates` e `buttonToggleStates`.

  Quebra:

  - `KitMessages` ganha as chaves obrigatórias `scrollableRegion`, `scrollRowPrevious` e `scrollRowNext`. Só quebra quem tipa um catálogo completo como `KitMessages` (`satisfies KitMessages`); o `messages` do `KitProvider` é parcial e segue igual. Num idioma sem catálogo embutido, esses textos saem em pt-BR até você traduzi-los.

- 476571a: Tema e tipografia: neutros, seleção, link e destaque derivados das entradas; papéis `label`, `count` e `code`; camada base opcional.

  - Novo: a entrada `--neutral`, ao lado de `--brand` e `--brand-accent` (em `:where(:root)`). Fundo, tinta, cartão, borda, entrada, barra lateral, `--chart-2` e sombras saem dela; o padrão é o literal da marca padrão, então os neutros não mudam ao trocar a marca. `:root { --neutral: var(--brand) }` os tinge pela marca (para seguir a marca de um `ThemeScope`, declare em `:root, .light, .dark`).
  - `--accent` e `--sidebar-accent` (hover, item atual, item ativo da navegação) passam a derivar da `--brand`, e `--brand-accent-foreground` do `--brand-accent`: troque o acento e o texto teal acompanha. Com marca própria, o hover, o item atual e o item ativo da navegação passam a ter a tinta da marca (antes, um cinza frio fixo). Com a marca padrão, os valores são os de antes, exceto o matiz do `--brand-accent-foreground` (185 no claro e 180 no escuro passam a 184, o matiz do acento).
  - O andamento (`--state-progress*`) se afasta da marca quando ela fica a menos de 30° dele (uma marca violeta, por exemplo), por CSS, também com a marca só em CSS. Com a marca padrão, segue em 287°.
  - Novo: tokens `--link` (a tinta) e `--link-decoration` (o `--ring`), `--text-highlight` e `--text-highlight-foreground` (a tinta clara da marca), com as classes `text-link`, `decoration-link-decoration`, `bg-text-highlight` e `text-text-highlight-foreground`, nos dois temas.
  - Novo: `checkThemeHues` e `ThemeHueCollision` em `@geminexus/reactify/foundations/theme-contrast`, a distância de matiz da marca até o erro (25°) e o andamento (30°). O `createKit`, o `updateConfig` e o `KitProvider` avisam em dev, uma vez por marca, quando a `brand` (hex, `rgb()` ou `oklch()`) fica perto do vermelho do erro.
  - Novo: papéis `text-label` (rótulo em caixa alta: seção, grupo, carimbo, cabeçalho de coluna), `text-count` (selo de contagem, com `tabular-nums`) e `text-code` (mono, 14/22). `text-caption` segue para os apps; o kit não o usa mais. O `cn` conhece os três.
  - Novo: família e caixa por papel, `--text-<papel>--font-family` e `--text-<papel>--text-transform` (`foundations/typography.css`, importado pelo `theme.css`). O `md:text-heading` e o `md:text-display` passam a levar a família de display.
  - Novo: utilitário `link` (a tinta, sublinhado de 1px no `--link-decoration`, afastado 4px, 2px no hover). O `Button` `plain`, o link do `Markdown` e o da célula da `DataTable` o usam; o sublinhado deles passa ao `--link-decoration` (igual à marca no padrão), e o da célula passa de 2px a 4px de afastamento.
  - Novo: `@geminexus/reactify/styles/base.css`, a camada base opcional: `h1`–`h3`, `p`, `small`, `code`, `kbd`, `samp`, `pre`, `mark` e o `a` sem classe nos papéis do tema. O `h1`–`h3`, o `p` e o `small` com um papel na classe (`text-title`, `md:text-heading`…) ficam de fora, e as peças do kit não mudam com ela (o título do `Dialog` e do `Card` seguem no papel, e o parágrafo do `Markdown` e do `QueryState` segue o tamanho da peça). Importe depois do `theme.css`; a ordem `tailwindcss`, `theme.css`, `base.css` é contrato. Sem o import, nada muda.
  - `CONTRAST_PAIRS` ganha cinco pares: o link sobre fundo e cartão, o texto sobre o destaque e o texto teal sobre fundo e cartão.

  Quebra:

  - `kitThemeTokens` e `KitThemeValues` ganham os tokens obrigatórios `link`, `text-highlight`, `text-highlight-foreground` e `brand-accent-foreground`. Só quebra quem escreve um tema próprio do zero como `KitThemeValues`; quem parte de `kitThemeValues` (`{ ...kitThemeValues.light, … }`) já os traz. O `checkThemeContrast` confere também os cinco pares novos.
  - Cabeçalho de coluna da `DataTable` (e do esqueleto da tabela) passa de 14px (`meta`, 600) a 13px (`label`, 600, 0.04em).
  - O indicador do `Stepper` e o contador das `Tabs` passam de 14px/500 (`meta`) a 13px/600 (`count`), e o contador do item da navegação de 14px/400 (`meta`) a 13px/600 (`count`); o valor no anel do `Progress` passa a peso 600.
  - O bloco de código (`pre` do `Markdown` e `CodeBlock`) passa de 14/22,75 (`meta` com `leading-relaxed`) a 14/22 (`code`), e o selo do painel de filtros perde o tracking de 0,04em (de `caption` a `count`).
  - A inicial do item sem ícone no rail e na `BottomNav` passa a ser o primeiro grafema de letra do rótulo, em caixa alta no `locale` (antes, o primeiro caractere com `uppercase` do CSS, que partia emoji e ignorava o idioma).
  - A família de `display`, `heading` e `code` não é token declarado no `:root`: o padrão (`--font-display`, `--font-mono`) é lido no próprio elemento, para o `--font-display` trocado num trecho chegar aos títulos. `var(--text-heading--font-family)` no CSS do app dá vazio enquanto o app não o declara; para trocar só um papel, declare o token dele.

- 5aff8b1: Densidade, padrões ajustáveis e mecanismos únicos: opções, menus, abas, nav e paleta seguem a densidade, os tempos que a pessoa percebe moram no `KitDefaults.Timing` e os mecanismos que o kit usa por dentro viram públicos em `helpers`.

  **Quebra (antes da 1.0, entra como minor):** saem da raiz `useIsClipped`, `useSaveBarPlacement`, `visibleCount`, `navItemName`, `getDismissDirection`, `SUCCESS_VISIBLE_MS` e `TEXT_FILTER_DELAY_MS`; a `List` com densidade passa à escala da célula; a `DataTable` vira cartão abaixo de 48rem, com a variante `table-card:` no lugar do `@max-2xl:`. A lista completa, com o substituto de cada uma, está na seção "Quebra" no fim.

  Densidade:

  - Tokens novos de altura por papel, nos 19 blocos do `density.css`: `--density-item-height` (aba, item de nav, de menu e da paleta), `--density-option-height` (opção do `SelectField` e do `AutocompleteField`; 44px no celular e 28/32/36px a partir de `md`) e `--density-option-padding-y` (o respiro do `ListItem` nas opções e na paleta).
  - Abas, itens da `NavList`, do flyout e da `AppBar`, itens de menu, do `ColumnMenu` e da paleta, o botão de fixar o rail da `Drawer` e as opções do `SearchField` e do `AutocompleteField` seguem a densidade; o item de menu troca a altura em `md`, não mais em `sm`.
  - A `List` em linhas usa a escala da célula da `DataTable` (8, 12 e 16px em `compact`, `default` e `comfortable`); "Padrão" fica igual a sem escolha (12px). Com `{ mobile: v }`, a lista volta à subárvore acima do celular. A densidade da `List` vence o `KitDefaults.ListItem.density` nos itens das linhas. O raio do cartão da grade sai da variável `--list-card-radius`.
  - `FieldBoxStyle.density` (o `Field.density` do `KitDefaults` e da `global`) e o `Skeleton.density` (presets `table`, `list` e `card`) aceitam valor por breakpoint.
  - O erro do `Confirmation` e o esqueleto da paleta seguem a densidade; o `ChipGroup` sem `density` segue a subárvore.

  Padrões:

  - Chave `KitDefaults.Timing`: `debounce` (padrão 300 ms) e `success` (padrão 2000 ms); o `Timing.success` ganha leitores: o sucesso do `Button`, o envio do `FormBuilder` e o `useCopy`.
  - A espera da digitação unificada em 300 ms: a busca do `AutocompleteField` e o `SearchField` eram 250 ms; o filtro de texto da `DataTable` já era 300. O `debounce` da instância (ou da chave `SearchField`) segue vencendo.
  - O "feito" unificado em 2000 ms: o sucesso do `Button` e do envio do `FormBuilder` eram 1600 ms.
  - `Toaster.actionDuration` (padrão 8000 ms): o tempo do toast com ação; o `duration` da chamada vence.
  - O `TruncatedText` segue o `Tooltip.delay` e o grupo de dicas em volta.
  - `DataTable.cardBelow` (`KitBreakpoint | false`, padrão `"md"`; também em `KitDefaults.DataTable` e no `Skeleton preset="table"`): o breakpoint de contêiner abaixo do qual a linha vira cartão, com a variante CSS `table-card:` para a classe só do cartão. A troca lê o `--container-kit-<bp>` do tema no CSS e no JS. `data-card-below` na raiz, em `dataTableStates` e `skeletonStates`.
  - `DataTable.skeletonRows` (padrão: a página até 8) e `DataTable.divider` (`"line" | "none"`, sem o fio entre as linhas), também no `KitDefaults.DataTable`.
  - A barra de ordem do cartão da `DataTable` fica numa linha que rola na horizontal, com esmaecimento na ponta; a rolagem lateral da tabela larga ganha o esmaecimento do `useScrollRegion`.
  - `mergeSlotProps`: a chave `slotProps` aninhada mescla subpeça a subpeça (o `slotProps.filterOptions.slotProps` da `DataTable` não apaga mais o do `KitDefaults`).
  - `maxLabels` no `select` (também em `KitDefaults.SelectField`): rótulos no gatilho do `multiple` antes do "+N".

  Mecanismos (públicos em `helpers` e na raiz):

  - `useCopy` (`CopyOptions`, `CopyState`): copiar com o estado "copiado" e o anúncio; o botão de copiar do `CodeBlock` usa o mesmo. Mensagens novas `copied` e `copyFailed`.
  - `useElementMeasure`, `useHideClass`, `isExternalHref`, `matchActivePath` e o tipo `PathCandidate`.
  - Já públicos e agora usados por todas as peças: `formatPlural` (todas as mensagens com contagem; "Mostrar 1.000 níveis ocultos" passa a formatar o número), `useAnnounce` (o contador dos campos não monta mais região viva própria) e `useDebouncedValue`/`useDebouncedCallback`.

  Quebra (antes da 1.0, entra como minor):

  - Saem da raiz do pacote, sem substituto público, porque eram mecanismo interno de uma peça: `useIsClipped` (use o `TruncatedText`), `useSaveBarPlacement` (a `Page` e o `FormBuilder` já posicionam a `SaveBar`), `visibleCount` e `navItemName` (use `messages.navItemWithCount(rótulo, contagem)`), `getDismissDirection` (interno do gesto do `Alert`). Os arquivos seguem nos subcaminhos `./components/*`, sem garantia.
  - Saem sem substituto com o mesmo nome: `SUCCESS_VISIBLE_MS` (use `Timing.success` no `KitDefaults`) e `TEXT_FILTER_DELAY_MS` (use `Timing.debounce`).
  - `KitMessages` ganha `copied` e `copyFailed`: só quebra quem tipa um catálogo completo; o `messages` é parcial; num idioma sem catálogo, os textos novos saem em pt-BR até traduzir.
  - A `List` em linhas com densidade (a prop, o `KitDefaults.List`, um `data-density` de ancestral ou a `global`) passa da escala 4/8/12px à da célula, 8/12/16px; sem densidade nenhuma, segue em 12px. Dentro de uma `List` em linhas, a `density` própria do `ListItem` também passa à escala da célula (8/12/16px); o `ListItem` solto segue em 4/8/12px.
  - `KitDefaults.ListItem.density` passa a alcançar as opções do `SelectField` e os itens da paleta (antes, `compact` fixo); `KitDefaults.Skeleton.density` chega ao esqueleto da paleta.
  - `SearchField` com `Field.density` `comfortable` não troca mais o item da lista por `default`: o item segue o token de opção da subárvore. Sai a prop interna `listDensity` das opções de busca.
  - O `Skeleton preset="list"` solto, sem densidade, passa de 8px para 12px por linha (a escala da célula, igual à `List`).
  - Um objeto por breakpoint em `KitDefaults.global.density` agora chega aos campos e ao `Skeleton` (antes avisava e ficava no padrão).
  - A `DataTable` vira cartão abaixo de 48rem de contêiner (`cardBelow="md"`), não mais de 42rem (672px, o `@2xl` do Tailwind): a tabela de 672 a 767px passa a cartão. A classe só do cartão troca o prefixo `@max-2xl:` pela variante `table-card:` (no `cellClassName`, no `rowClassName` e em `classNames.card`, `row`, `cell`, `totals` e `cardSort`).
  - A barra de ordem do cartão não quebra mais em linhas: rola na horizontal.
  - `mergeSlotProps`: um `slotProps` aninhado mescla por subpeça (antes, a camada mais forte vencia inteira).
  - `ChipGroup` sem `density` segue o `data-density` do ancestral (antes, `default` fixo); o `Alert` do `Confirmation` deixa de ser `compact` fixo.

- 5aff8b1: Lacunas das telas de prova: portas genéricas para o que o app montava à mão (largura do item da fileira, meta em coluna, amostra de cor, pares rótulo/valor, ação que abre diálogo, slots com o desenho padrão).

  - `ScrollRow.itemWidth` (também em `KitDefaults.ScrollRow`): a largura de todos os itens, por token de espaço (`"44"`), valor CSS (`"176px"`) ou `"auto"`, por breakpoint; valor inválido avisa em dev e vale `auto`. Nas setas da fileira, um campo de texto dentro do item fica com `←`, `→`, `Home` e `End`.
  - `ListItem.metaLayout` (`"inline" | "column"`, padrão `inline`; também em `KitDefaults.ListItem`): com `column`, a ponta ocupa as linhas do título e da descrição, e cada filho de bloco é uma linha. A raiz leva `data-meta-layout`.
  - O `ListItem` por props numa `List ordered` desenha a posição; o item composto sem `ListItemPosition` avisa em dev.
  - `DescriptionList` nova: pares rótulo/valor (`items`), `layout` `inline` ou `stacked` e `columns` por breakpoint (pelo contêiner), `density`, `loading`, `empty`, valor vazio como "—" com nome para o leitor de tela, `classNames`, `slots.label`/`slots.value` com `renderDefault` e a chave `DescriptionList` no `KitDefaults`. O "—" com nome vale também na `Metric` e na `DataTable`.
  - Amostra de cor: `ChipGroupItem.color` desenha um ponto na cor exata; `Avatar.variant` (`"tonal" | "flat"`) pinta a cor cheia; `Image.fallbackColor` pinta a placa de reserva inteira. `ChipGroup.slots.chip` troca o chip inteiro, com o `renderDefault` e as props do botão (`slots` também na chave `ChipGroup`). `Avatar.fallback` aceita função (`{ name, initials }`) e entra no `KitDefaults`, e as chaves `Avatar` e `Image` aceitam `rounded` (o da `global` não chega a elas).
  - Dentro do `AvatarGroup`, o avatar `xs` ou `sm` mostra uma inicial só.
  - Tonal sobre tonal: tokens `--secondary-raised` e `--accent-raised` (utilitários `bg-secondary-raised` e `bg-accent-raised`); dentro do `Card` tonal, o chip, o avatar e os botões tonais neutros sobem um degrau, também no hover.
  - Algarismos por papel: `--text-<papel>--font-variant-numeric` em todos os papéis de texto (o `count` segue `tabular-nums`).
  - `ActionConfig.dialog` (as props do `Dialog`): a ação abre o diálogo, como o `confirm`. Na barra, no menu, no menu de contexto e na paleta, o diálogo mora na peça, com as props atuais e o contexto do app; no toast, no vazio e no `QueryState`, no `KitProvider` da raiz.
  - Slots com `renderDefault`: `slots.header` do `Dialog` (caixa e sheet) e do `Popover`, `slots.icon`/`title`/`close` do `Alert`, `slots.item` da `CommandPalette`, `slots.level` do `Breadcrumbs`, `slots.value`/`slots.trend` da `Metric` (também no `KitDefaults`) e `slots.step` do `Stepper`; `slotProps.back`, `slotProps.next` e `slotProps.finish` nos botões do `Stepper`. `slots` entra nas chaves `Alert`, `Dialog` e `Popover` do `KitDefaults`.
  - `Page`: o título `h1` usa o papel `text-display` (os níveis 2 a 6 seguem em `text-heading`); `divider` (`"line" | "none"`, também em `KitDefaults.Page`) tira o fio do cabeçalho `plain`; com `actionsPlacement="title"`, a barra de ações não recolhe a partir de `sm` (o `slotProps.actionBar.overflowBelow` vence).
  - `Card`: `align` (`"start" | "center"`), `color` (tom do kit ou cor CSS, pelo vocabulário; com cor livre, o `tonal` tinge a folha e o `outlined` pinta só o fio, e o texto fica o do cartão) e `onClick`, que vira um botão esticado no título, como no `ListItem` (pede `title`; com `href`, vale o `href` e avisa em dev). `data-align` e `data-color` nos estados.
  - `Button`: alternância com `pressed`, `defaultPressed`, `onPressedChange` e `pressedIcon`; `aria-pressed` e `data-pressed` (em `buttonStates`); marcado, o `outlined` e o `text` viram `tonal`, e o `tonal` vira `flat`.
  - `AppBar`: `variant="plain"` (sem fundo nem fio); no celular com menu e sem `title`, a marca fica entre o menu e as ações quando cabe; cada barra registra a variante no shell pelo próprio id.
  - Campos: `labelPlacement` (`"top" | "hidden" | "inline"`, por breakpoint, também em `KitDefaults.Field`; `data-label-placement`), `width` no campo convencional (`"full"`, `"auto"`, token de espaço ou valor CSS, por breakpoint), `slotProps.input` para os atributos nativos do input (`maxLength`, `autoComplete`, `enterKeyHint`, `inputMode`…) e a variante `tonal` (fundo, fio em volta e raio inteiro; com `rounded="full"`, a pílula preenchida).
  - `CheckboxField` em grupo: `selectAll` (caixa mestre com estado misto e a contagem "3/5", parte `selectAll`) e `onChange` com o tipo do valor inferido de `options`. `FieldOption.group` aceita nó (`{ label, textValue }`). A caixa de marcar tem o raio com teto: não vira círculo com o fator de raio alto.

  Quebra (antes da 1.0, entra como minor):

  - `Avatar.fallback` virou slot: `fallback={null}` esvazia a reserva (antes caía nas iniciais).
  - `KitThemeValues` ganha `secondary-raised` e `accent-raised`: só quebra quem tipa um tema completo sem partir de `kitThemeValues`; o `checkThemeContrast` de um tema próprio passa a pedir os dois.
  - Dentro do `Card` tonal, o `--secondary` dos filhos é o degrau elevado: quem pintava `bg-secondary` ali vê o degrau acima.
  - `ActionConfig` ganhou o ramo `dialog`: código que chama `action.onSelect()` depois de estreitar só por `href === undefined` deixa de compilar (use `action.onSelect?.()`). `CommandPaletteSlotMap` ganha `item` (só quebra quem tipa o mapa completo).
  - Com um slot de cabeçalho no `Popover`, o `label` passa a dar o nome ao painel quando o título não é desenhado.
  - Com `slots.step` sem o `renderDefault`, o painel do assistente é nomeado pelo texto inteiro da etapa.
  - `Card.onClick` deixa de ser o evento nativo da raiz: agora é `() => void` e vira o botão do título (para ouvir o clique na raiz, use `onClickCapture`). `Card.color` deixa de ser o atributo HTML e passa a `KitColor`.
  - O título `h1` da `Page` passa de `text-heading` a `text-display`: muda o visual de toda página sem `headingLevel`.
  - Na `Page`, a partir de `sm`, com `actionsPlacement="title"` (o padrão), as ações quebram linha em vez de recolher em "Mais ações"; para o antigo, `slotProps.actionBar.overflowBelow: 360`.
  - `AppShellState.setAppBarVariant` passa a `(id, variant | null) => void`: só quebra quem monta o estado do shell à mão.
  - `KitMessages` ganha `selectAllOptions` e `optionsChecked(checked, total, count)`: só quebra quem tipa um catálogo completo; o `messages` é parcial; num idioma sem catálogo, os textos novos saem em pt-BR até traduzir.
  - `Card` com cor livre no `tonal` e no `outlined`: o texto fica o do cartão, não a cor (com cor escura no tema escuro, o texto sumia). Os tons do kit não mudam.
  - `FieldOption.group` e `SearchItem.group` passam a `string | FieldOptionGroup` (`{ label, textValue }`): quem lê o `group` como `string` estreita o tipo.
  - `CheckboxField` passa a ter duas assinaturas (grupo com `options` e caixa solta), com o tipo do valor inferido das `options`: um `onChange` anotado com um tipo que não casa com o das `options` deixa de compilar.
  - `FieldVariant` ganha `tonal`, e `KitDefaults.Field.slotProps` ganha `input`: só quebra quem trata todos os valores ou monta o tipo completo.
  - `checkboxFieldParts` ganha `selectAll`, e `fieldStates` ganha `data-label-placement` (a ordem das listas muda).
  - No `AutocompleteField` `multiple`, o input vazio e sem foco deixa de ocupar 64px na linha dos chips (cresce com o foco ou o texto).
  - O `ListItem` por props numa `List ordered` passa a mostrar a posição (antes, não mostrava nada).
  - No celular, com menu e sem `title`, a marca da `AppBar` aparece quando cabe; antes, saía sempre.
  - `Button`: as props do app entram antes do `data-slot` e dos `data-*` de estado do kit, que passam a vencer (dentro de uma dica, o botão segue com `data-slot="button"`); `aria-pressed` e `aria-busy` do app só perdem quando o botão alterna ou carrega.

- 0d3b790: Lote de peças e ajustes para o cliente da Lista.

  - **quebra** `Tabs`: a aba ativa passa a ser pintada no `color`, com padrão `primary` (como no `ButtonToggle`); `color="neutral"` devolve o desenho sem cor. Novo `slots.end`, conteúdo preso na ponta final da faixa.
  - **quebra** `Metric`: com `onClick`, a métrica inteira vira um botão (como o link do `href`), com o rótulo como nome. Novos `layout="value-first"` (o número grande em cima) e `chevron={false}` para tirar a seta.
  - `List`: `animate` (`false` desliga a presença, `"enter"` deixa só a entrada); rolagem infinita nos dois sentidos (`hasPrevious`, `onStartReached`, `loadingPrevious`) com a âncora do item do topo; `loadAhead` e `loadMoreSkeleton`; a promessa do callback vale como carga em voo, e só uma parte é pedida por vez.
  - `ScrollIndex` (novo): índice de rolagem rápida com seções livres, clicável no mouse e de arrastar no toque, com o chip da seção, `onJump` para a lista carregada sob demanda e `indexPosition` para marcar os itens da `List` e da `DataTable`.
  - `DataTable`: `pagination={false}` tira o rodapé; as props de fim da `List` ligam a rolagem infinita; o seletor de itens por página some com uma opção só; `scrollToTopOnPageChange`; `hideBelow` esconde a coluna abaixo de um breakpoint do contêiner; `minWidth` de coluna com prioridade de truncar.
  - `QueryState`: a marca "Atualizando" fica por cima, sem empurrar o conteúdo; `isPlaceholderData` marca o dado de antes (`data-placeholder`). `List` e `DataTable` não marcam "Atualizando" enquanto carregam a parte de uma borda.
  - `ExpandableText` (novo): texto recolhido com "Ler mais" e "Ler menos".
  - `ChipGroup`: `wrap` por breakpoint; `wrap={false}` põe os chips numa linha só que rola de lado, com as pontas esmaecidas.
  - `Avatar`: `href` (o avatar vira link pelo `linkRenderer`), tamanho livre em px (`size={56}`), `3xl` e `4xl`; a foto já em cache aparece sem piscar e a foto carrega só perto da área visível.
  - `ListItem`: o título clicável corta em vez de estourar, e o título sozinho fica centrado na vertical.
  - `EmptyState`: `layout="inline"`, uma linha apagada no lugar do quadro, aceito também no `empty` do `QueryState`, da `List` e da `DataTable`.
  - `Image`: a reserva personalizada não herda o tamanho nem o respiro do ícone padrão.
  - `Dialog`: `background` atrás do painel, `titleHidden` por breakpoint, maximizar do sheet controlado (`maximized`, `onMaximizedChange`, `defaultMaximized`), `useDialogControls` para o conteúdo agir no diálogo, `DialogFold` para a altura do sheet e a alça com área de toque maior.
  - `Drawer`: `backdrop` da temporária (tela toda, só o conteúdo ou nenhum) e `background` atrás do painel.
  - `Button`: `feedback` ao ativar, com vibração, animação `pop` e a camada `slots.feedbackEffect`; novas partes `feedbackContent` e `feedbackEffect`.
  - `haptic` e `useHaptic` (novos): vibração do aparelho por nome (`tap`, `double`, `triple`, `long`) ou pela série crua da Vibration API, com nomes e desligamento pela chave `Haptics` do `KitDefaults`.
  - Pacote inicial menor: o toast, os filtros e recursos opcionais da `DataTable`, os diálogos de ação e os hosts do confirm carregam sob demanda.
  - Os decorators do Storybook (`storybook/decorators`) não gravam mais tamanho e densidade no `localStorage`.

- 4022094: Item de navegação ganha `activeIcon` (o ícone do item ativo, em todos os modos: lista da `Drawer`, rail, flyout, `BottomNav` e `AppBar`), `mobileIcon` e `mobileActiveIcon` (os ícones da `BottomNav`, par do `shortLabel`). A `NavList`, a `Drawer` e a `BottomNav` ganham `activeIcon?: boolean` (também nos `KitDefaults`) para desligar a troca no ativo.
- 184ba4f: Navegação: novo `count` no item (total informativo, "Artistas, 12"), número discreto na lista e selo no ícone no rail e na `BottomNav`, com a parte `count` no `classNames`. O selo do ícone ficou menor e na quina do ícone.
- 53fcb73: `RadioField`: `layout="cards"` desenha cada opção como um cartão clicável inteiro, com o rótulo como título, a descrição como linha de apoio e o botão no fim; `indicatorPlacement="start"` o põe no começo (só existe nos cartões). Os dois também valem no `KitDefaults`, chave `RadioField`. A forma sai em `data-layout` e o lado em `data-indicator-placement` na raiz; a opção escolhida leva `data-checked`.
- 92062d0: Motor de arrasto público, `useSwipeGesture` (em `helpers`): gesto num sentido por Pointer Events, com trava de eixo, folga, faixa de borda, velocidade e decisão ao soltar, sem render por quadro e com movimento reduzido. A `Drawer` temporária passa a usá-lo para abrir e para fechar: arrastar o painel aberto para o lado de onde veio a fecha (aberta pelo gesto ou pelo botão). Corrige o toque no fundo depois de abrir arrastando, que às vezes precisava de dois toques para fechar: com qualquer drawer aberta, o gesto de abrir não escuta mais toque nenhum.

  O arrasto não começa em elemento com arrasto próprio (toast, slider, alça do sheet, painel de sobreposição): arrastar um toast para dispensá-lo não abre mais a drawer. Outro elemento que arrasta sozinho pede `data-swipe-ignore`.

- 544aecd: `Toast`: o botão de ação segue o tamanho do app (`KitDefaults.Button.size`) em vez de `sm` fixo. Nova `actionPlacement` (`"start"` padrão ou `"end"`, no fim da linha, abaixo da descrição) nas opções do `toast(...)`, no `Toaster` (`toaster={{ actionPlacement }}`) e na chave `Toast` dos padrões; o cartão expõe `data-action-placement`.

  - O padrão `Toast.actionPlacement` do `KitDefaults` entra no mapa de valores (o build quebrava sem ele).

- 7ac73bd: Variante `solo` no vocabulário: fundo da superfície neutra (`muted`), sem borda, com o `color` só no texto e no ícone. Vale no Button, Chip, ChipGroup, Card, Alert, Avatar, ButtonToggle e nos campos (`variant: "solo"`, borda só no foco e no erro); `global: { variant: "solo" }` alcança também o `Field`.

### Patch Changes

- 783ebe7: `AppBar`: um campo no meio (a busca) tem largura máxima de 28rem; troque pela variável `--app-bar-search-max-width` no `classNames.content`.
- 8fdef90: BottomNav: os itens têm a mesma largura (uma coluna igual por item), o rótulo desce um degrau (13px, o tamanho do papel `label`) e fica numa linha só, cortado com reticências quando não cabe, e o respiro de cima e de baixo dentro da barra fica simétrico.
- 8dfe46a: `DataTable`: com `slots={{ summary: null }}` e sem o menu de colunas nem o "selecionar todos", a faixa do topo não monta mais (sem os 34px e os espaços).
- 287cb0a: `ListItem`: o `[&_svg]:size-*` vale só na placa de ícone, não na capa nem na mídia sem placa (arte SVG mantém o tamanho); a parte `position` ocupa todas as linhas da grade e se centraliza.
- 25eb624: `NavList`: o número do `badge` segue a cor do item, como o `count`.
- f27ac4e: `Pagination`: redimensionar a tela não redesenha mais a paginação a cada pixel; ela só renderiza de novo quando a janela de números passa a caber ou deixa de caber.
- f84fdfe: `CommandPalette`: digitar na busca não troca mais o contexto do diálogo que cada comando lê. `Drawer` em rail sem `expandOnHover`: passar o mouse não redesenha mais a navegação.
- b49197d: Navegar pela casca ficou mais leve no celular. A rota sai do `useKit()` e passa a ser lida por `useCurrentPath()` (em `helpers`): trocar de página não redesenha mais toda peça que lê o kit. Abrir e fechar as drawers do `AppShell` redesenha só a `Drawer` e os botões que a abrem (o `useAppShell()` continua igual). No toque, os itens de navegação sem motivo de desabilitado não montam mais a dica, que só abre com mouse.
- 98ce31c: `TruncatedText`: o texto que cabe não monta mais o tooltip, que só existe enquanto o texto está cortado. Uma `DataTable` cheia, a `Breadcrumbs` e o `Metric` ficaram mais leves a cada render, sem mudança de comportamento.
- 626daa8: `RadioField`: o ponto do radio marcado fica no centro geométrico (o miolo ocupava 16px dentro de uma caixa útil de 14px e saía 1px deslocado, também no radio da `DataTable`). Nova parte `control` em `classNames` para o círculo de cada opção, e o ponto ganha `data-slot="radio-group-dot"` (o miolo já tinha `radio-group-indicator`), para trocar o visual marcado só com classes.
- 8dcc010: `useSwipeGesture`: com o gesto decidido, o `touchmove` do navegador é cancelado. Antes, o navegador rolava o eixo livre junto e a inércia dessa rolagem comia o próximo toque: depois de abrir a `Drawer` arrastando, o primeiro toque num item ou no fundo não agia.

  O motor também ouve o `touchmove` sem ser passivo desde que o gesto liga: o navegador decide no `touchstart` se o toque pode ser cancelado, e o ouvinte criado só no `pointerdown` às vezes chegava tarde.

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
