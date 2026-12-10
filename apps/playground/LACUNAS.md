# Lacunas do kit achadas nas telas de prova (ondas A e B)

As telas `lista.html` do playground (Lista, Administração e Sala de festa)
montam o canvas "Lista de músicas" só com tema (`createKit`: marca, raio,
famílias; tokens de papel no `src/lista/theme.css`), `KitDefaults` e
composição de peças. Regra seguida: nenhum `className` solto em peça do kit,
nenhum seletor de `data-slot`, nenhum `!important`. O app usa classe só para
pôr um papel de texto do tema (`text-label`, `text-heading`, `text-display`,
`text-title`): em elemento próprio, inclusive no `title` em nó do `Card`, e
no título da `Page`, pela parte `title` de `KitDefaults.Page.classNames`.

Ficam no app, cada um marcado na tela com o cartão "No app: …" (`AppOnly`,
com o ícone do item):

| Item                               | Onde está o marcador                                                |
| ---------------------------------- | ------------------------------------------------------------------- |
| Botão flutuante arrastável da sala | Lista, Início (`#/`)                                                |
| Mapa dos bares                     | Onde cantar (`#/onde`)                                              |
| QR Code da sala                    | Administração, máquina em festa (`#/admin/maquinas/m1`)             |
| Reordenar a fila por arrasto       | Administração, controle da máquina (`#/admin/maquinas/m1/controle`) |
| Campo de cor livre                 | Administração, Aparência (`#/admin/aparencia`)                      |

Abrir: `make playground:up` e `http://localhost:16107/lista.html#/`. Rotas:
`#/`, `#/explorar`, `#/onde`, `#/favoritos`, `#/perfil`, `#/busca?q=rock`,
`#/sala` (convidado) e `#/sala?conta=1` (com conta); `#/admin` (Pessoas),
`#/admin/papeis`, `#/admin/papeis/r2`, `#/admin/papeis/novo`,
`#/admin/concessoes`, `#/admin/clientes`, `#/admin/aparencia`,
`#/admin/maquinas`, `#/admin/maquinas/m1`, `#/admin/maquinas/m1/controle` e
`#/admin/maquinas/parear`. Em `#/perfil`, "Simular sem conexão" mostra o
`banner` do `AppShell`.

Cada item traz a tela, o que o canvas pede, o que o kit dá hoje e a porta
genérica proposta. A ordem segue o impacto nas 19 pranchas.

## Alto impacto

1. **Os rótulos da `BottomNav` quebram no meio da palavra (390).**
   - Tela: Lista, no celular.
   - Canvas: abas com rótulo curto de uma linha ("Início", "Explorar",
     "Onde", "Favoritos"…). A sala abre pelo botão flutuante.
   - Kit: com seis itens `mobile` (sem o "Mais"), sai "Iníci/o",
     "Explo/rar" e "Favori/tos". O `wrap-anywhere` do rótulo quebra no meio
     da palavra, e o item não tem rótulo curto. Com cinco itens e o "Mais"
     (Sala sem `mobile`), o defeito era o mesmo. O "Mais" aparece sempre que a
     drawer tem item fora da barra; no canvas, esses itens (Artistas,
     Gêneros, Administração) ficam só no desktop.
   - Porta:
     - o rótulo quebra só entre palavras e, sem espaço, reduz o papel ou
       corta com reticências;
     - `shortLabel` no `NavLink` para a `BottomNav` e o rail;
     - `more={false}` na `BottomNav`, para o app que dá outro caminho aos
       itens que sobram.
   - Hoje: a `BottomNav` recebe uma `nav` só dela, com cinco itens de rótulo
     curto ("Onde" no lugar de "Onde cantar"), e a Sala sai da barra. É
     config, mas repete os itens da drawer.

2. **O item do `ScrollRow` não tem largura própria.**
   - Telas: Lista (Artistas em alta e Álbuns).
   - Canvas: cartões de largura fixa (176 px no artista, 150 px no álbum).
   - Kit: cada item mede o próprio conteúdo. Os cartões saem com larguras
     diferentes, e a capa quadrada muda de tamanho de um item para o outro.
   - Porta: `itemWidth` (token ou valor CSS, por breakpoint) no `ScrollRow`,
     com padrão em `KitDefaults.ScrollRow`.

3. **O `meta` do `ListItem` só cabe uma linha.**
   - Telas: Lista (linha de música) e Sala.
   - Canvas: na ponta, o código grande e o pacote embaixo.
   - Kit: o `meta` mora na linha do título. Com duas linhas, invade a
     descrição e as letras se sobrepõem. Hoje o pacote foi para a descrição.
   - Porta: a ponta ocupa as linhas do título e da descrição (`meta` em
     coluna própria), ou `metaDescription` no item.

4. **O campo não tem largura própria numa fileira.**
   - Telas: Administração (busca e "Filtros"; "Ver como" na barra).
   - Canvas: a busca e o botão de filtros na mesma linha; o "Ver como" na
     barra do topo.
   - Kit: o campo convencional é `w-full`. A `Stack` horizontal quebra, e na
     `AppBar` o seletor empurra o botão para baixo. Hoje o "Ver como" foi
     para o rodapé da drawer.
   - Porta: `width` no campo (`"auto"`, token ou valor por breakpoint) e
     `labelPlacement: "hidden" | "inline"` para barras.

5. **O rótulo do campo fica sempre visível.**
   - Telas: Lista (busca), Sala (busca do catálogo) e Administração
     (permissões, que repetem o título do cartão).
   - Canvas: busca em pílula sem rótulo, só com o placeholder.
   - Kit: o `label` desenha o texto acima do campo. Sem ele, o nome
     acessível vira o genérico "Buscar".
   - Porta: `hideLabel` (o rótulo só para o leitor de tela), com padrão por
     `KitDefaults` em cada campo.

6. **O título da `Page` tem o papel do h2.** Classe C. Todas as telas.
   - Canvas: h1 em cartaz de 32 px no celular e 48 px no desktop; o h2 das
     seções tem 22 px.
   - Kit: o título usa `text-heading`, o mesmo papel dos h2. Subir o token
     sobe os dois, e o h1 não se destaca (era o sinal mais forte de
     "genérico").
   - Hoje: o app põe `text-display` na parte `title` pelo
     `KitDefaults.Page.classNames` (o `cn` do kit descarta o `text-heading`).
     O `h1`, o equilíbrio e a quebra do kit ficam.
   - Porta: o padrão do título da `Page` no `text-display` (ou um token
     `--page-title-*`), sem precisar de classe no app.

7. **O fio do cabeçalho da `Page` não sai.** Classe B. Todas as telas.
   - Canvas: o cabeçalho não tem fio; a separação sai do espaço.
   - Kit: o `headerVariant="plain"` sempre desenha o `border-b`.
   - Porta: `divider={false}` (com padrão em `KitDefaults.Page`), ou
     `headerVariant: "bare"`.

8. **O `Card` não tem cor.** Classe B. Lista (destaque "Nº 1").
   - Canvas: o cartão é tingido no matiz da música (`hsl(h 38% 24%)`).
   - Kit: o `Card` só tem superfícies neutras (`tonal`, `flat`,
     `outlined`, `plain`).
   - Porta: `color` no `Card` (tom do kit ou cor CSS), como no `Chip` e no
     `Avatar`.

9. **Tonal sobre tonal não muda de degrau.** Classe C. Administração
   (selo "Sistema" em Papéis), toda lista dentro de um cartão e a barra do
   topo.
   - Canvas: o grupo (`#18181D`) leva marcas e selos num degrau acima
     (`#26262E`).
   - Kit: o `Card` tonal e o `Chip`/`Avatar` tonal neutros usam o mesmo
     `--secondary`. Dentro do cartão, o selo e a marca perdem o fundo.
   - Também na folha: com `--card` igual ao `--secondary`, o "Sugerir" tonal
     e o seletor de modo sumiam na `AppBar`.
   - Hoje: as marcas das pessoas vão na cor da marca (`color="primary"`), o
     "Sugerir" vai no tonal da marca e o tema põe o `--card` um degrau
     abaixo do `--secondary` (o que afunda o marcado do `ButtonToggle`
     tonal: lacuna 28).
   - Porta: a superfície tonal aninhada sobe um degrau (`--surface`
     relativo), ou um token `--secondary-raised`.

10. **Botão e campo têm 40 px no desktop.** Classe B. Todas as telas.
    - Canvas: botões de 48 a 56 px e campos de 54 px.
    - Kit: o `Button` `lg` (padrão do app) dá 48 px no celular e 40 px a
      partir de `sm`, e o botão não segue a densidade. O campo
      `comfortable` dá cerca de 49 px no celular e 40 px no desktop.
    - Porta: tamanho `xl` no botão e uma densidade de toque no desktop (ou a
      altura do campo por token).

11. **O campo `filled` não tem raio inteiro.** Classe B. Lista (busca),
    Sala e Administração.
    - Canvas: pílula preenchida (fundo `#1F1F26`, fio de 6 % em volta, raio
      inteiro).
    - Kit: o `filled` arredonda só os cantos de cima e põe o fio embaixo; com
      `rounded: "full"`, vira uma aba. O app usa `rounded: "lg"`.
    - Porta: variante `tonal` (fundo, raio inteiro, fio discreto em volta).

## Médio impacto

12. **O padrão da barra de ações da `Page` recolhe na linha do título.**
    - Telas: Lista (Início) e Sala.
    - Kit: a barra mede a própria largura. Na linha do título (caixa do
      tamanho do conteúdo), sem `overflowBelow: false`, tudo vai para "…",
      até em 1440. A prova resolve com `KitDefaults.Page.slotProps.actionBar.overflowBelow: false`,
      porta que já existe. No celular, as ações descem para a linha de baixo,
      como manda o kit.
    - Porta: com `actionsPlacement="title"`, a `Page` passa
      `overflowBelow: false` por padrão, como o `headerActions` do `Card` já
      faz.

13. **O `Card` não centraliza nem abre na mesma tela.**
    - Telas: Lista (artista em alta e o destaque "Nº 1").
    - Canvas: o artista em coluna, centrado; o cartão inteiro abre o detalhe
      na mesma tela.
    - Kit: o `Card` alinha à esquerda e só navega por `href`. O título em
      cartaz já sai com `title` em nó, e o sobretítulo, com `slots.header` e
      `renderDefault` (usados na tela).
    - Porta: `align: "start" | "center"` e `onClick` no `Card`, com o mesmo
      botão esticado do `ListItem`.

14. **O `ListItem` por props não desenha a posição da `List ordered`.**
    - Telas: Lista (ranking) e Sala (fila).
    - Kit: o número sai só no `render` por config ou compondo
      `ListItemPosition` à mão. Com `title` por props, some sem aviso. Hoje as
      linhas são compostas por partes.
    - Porta: o `ListItem` por props desenha a posição do contexto, ou avisa
      em dev se não puder.

15. **O `Button` não tem estado de alternância.**
    - Telas: Lista e Sala (favoritar) e Sala (sino dos avisos).
    - Canvas: o coração fica cheio quando marcado.
    - Kit: o app passa o `aria-pressed` nativo e troca o ícone e a cor.
    - Porta: `pressed`, `defaultPressed` e `onPressedChange` no `Button` (pelo
      `useControllableState`), com `data-pressed` em `buttonStates` e
      `pressedIcon`.

16. **A escala do raio deixa a caixa do checkbox redonda.**
    - Tela: Administração (permissões de Papéis e Concessões).
    - Causa: o checkbox usa `rounded-xs` fixo e não lê o `rounded` global.
      Mas o `--radius-xs` cresce com `--kit-radius-factor`: com `radius: "lg"`
      no `createKit` (fator 1,5), o raio dá 9 px (cerca de 9,6 px no celular,
      com a escala). Numa caixa de 16 px, isso passa da metade do lado, e a
      caixa vira um círculo, igual a um rádio.
    - Porta: o raio da caixa de marcar não segue o fator do raio, ou tem um
      teto proporcional ao lado (`min(var(--radius-xs), 25%)`), para a forma
      do controle não mudar de sentido com o tema.

17. **Falta "marcar todas" no grupo de checkbox.**
    - Tela: Administração (cada grupo de permissões).
    - Canvas: uma caixa por grupo, com estado misto, e a contagem "3/5".
    - Kit: o `CheckboxField` em grupo não tem a caixa mestre. O app usa um
      botão "Marcar todas" e a contagem no subtítulo.
    - Porta: `selectAll` (rótulo) no `CheckboxField` em grupo, com o estado
      misto (`aria-checked="mixed"`).

18. **Par rótulo/valor em texto.**
    - Telas: Sala (Máquina, Na sala agora) e Administração (Situação, Último
      acesso).
    - Canvas: lista de pares chave/valor.
    - Kit: o `Metric` só aceita número, e o app monta o rótulo e o valor
      com papéis soltos.
    - Porta: peça `DescriptionList` (`items: { label, value }[]`, em linha ou
      em coluna por breakpoint).

19. **Amostra de cor pura.**
    - Tela: Administração, Aparência (cor da marca).
    - Canvas: botões redondos na cor exata.
    - Kit: o `Avatar` com `color` usa a superfície `tonal` (cor apagada sobre
      fundo escuro), e a amostra não mostra a cor. O campo de cor livre fica
      com o app (marcado).
    - Porta: `color` por item no `ChipGroup` (o ponto na cor exata), ou
      `variant="flat"` no `Avatar`.

20. **A primária da `Page` não abre um `Dialog`.**
    - Tela: Administração, Clientes ("Nova casa").
    - Kit: `primaryAction` é `ActionConfig` (`onSelect` ou `href`). O
      diálogo fica controlado no app (`open` e `onOpenChange`), sem o
      `trigger` sem estado.
    - Porta: `dialog` no `ActionConfig` (as props do `Dialog`), aberto pela
      própria ação, como o `confirm`.

21. **A `AppBar` não tem variante sem superfície.** Classe B. Lista no
    desktop.
    - Canvas: a barra do topo tem o fundo da página, sem fio.
    - Kit: `docked`, `floating` e `inset` desenham `bg-card` e fio.
    - Porta: `variant: "plain"` (sem fundo nem fio).

22. **A `DataTable` tem fio fixo em cada linha.** Classe B. Ranking no
    desktop.
    - Canvas: lista com colunas, linhas de 64 px sem fio, raio no hover.
    - Kit: a linha tem `border-b` fixo, sem `divider`. Contagem, ordem e
      paginação saem por slot e `sortable: false`, mas o fio fica.
    - Hoje: o ranking do desktop usa a mesma lista de linhas do celular.
    - Porta: `divider: "none" | "line"` na `DataTable`, como na `List`.

23. **O cartão não serve de grupo de lista.** Classe B. Administração.
    - Canvas: grupo tonal de raio 28 e respiro de 6 px, com as linhas de
      ponta a ponta.
    - Kit: o `Card` `compact` ainda deixa 24 a 32 px de respiro em volta da
      `List`.
    - Porta: `variant="tonal"` na própria `List` (grupo), ou `density` de
      respiro zero no `Card`.

24. **A mídia do `Card` horizontal estica até a altura do cartão.** Classe
    B. Lista no celular (destaque).
    - Canvas: capa quadrada de 96 px ao lado do título.
    - Kit: a coluna da mídia ocupa a altura toda, e a capa vira um retângulo.
    - Hoje: no celular, a capa vai no `slots.header`, ao lado do título.
    - Porta: `mediaSize` (ou `aspect`) na mídia do cartão horizontal.

25. **Os itens da navegação não seguem a densidade.** Classe B. Lista e
    Administração no desktop.
    - Canvas: itens de 48 px, raio 24, 15/600.
    - Kit: `min-h-9` fixo no desktop (36 px). A densidade `comfortable` do
      app não alcança a `Drawer`.
    - Porta: a altura do item lê a densidade, ou `density` no `NavList`.

26. **A `Page` não tem sobretítulo nem fundo de cabeçalho.** Classe B.
    Lista no desktop e Sala.
    - Canvas: sobretítulo em caixa-alta acima do título e, no desktop, a
      faixa do cabeçalho em degradê.
    - Hoje: o sobretítulo sai pelo `slots.header` com `renderDefault`. O
      degradê pede CSS do app e ficou fora.
    - Porta: `eyebrow` na `Page`, e um fundo de cabeçalho por token.

27. **A `Page` não tem largura de coluna estreita.** Classe B. Sala
    (entrada).
    - Canvas: coluna centrada de 520 px.
    - Kit: o `width` da `Page` tem `full`, `contained` e `narrow`; o `narrow`
      dá cerca de 768 px.
    - Porta: um degrau menor (`compact`, cerca de 32 rem), ou largura por
      token.

28. **O marcado do `ButtonToggle` tonal afunda no escuro.** Classe C. Lista
    (seletor de modo e "Sistema padrão") e Administração (seletor de modo).
    - Kit: no `tonal`, o trilho é `--secondary` e o marcado é `--card` com
      sombra. No escuro, o `--card` fica abaixo do `--secondary` (também no
      tema padrão do kit: L 0,22 contra 0,28), e o marcado parece afundado,
      mais escuro que o trilho.
    - Hoje: os dois seletores usam `variant="text"` com `color="primary"`
      (sem trilho, o marcado no tonal da marca). Subir o `--card` acima do
      `--secondary` clareava a barra do topo, que no canvas tem o fundo da
      página.
    - Porta: o marcado do `tonal` usa uma superfície acima do trilho
      (`--secondary-raised`, ou `--popover` no escuro).

## Baixo impacto

29. **A `Drawer` `end` não tem largura própria.** Tela: Lista (detalhe da
    música no desktop, painel de cerca de 360 px no canvas). O token
    `--drawer-width` (16rem) já existe, mas vale para as duas drawers: no tema,
    ele alarga também a navegação. A prova ficou nos 16rem (o cabeçalho do
    cartão do código quebra em duas linhas). Porta: `--drawer-end-width`, ou
    `width` na `Drawer`.

30. **A `AppBar` do celular esconde a marca com o botão de menu.**
    Tela: Administração. Em 390 aparecem só o menu e o "Voltar ao app"; o
    nome "Administração" some. Porta: a marca (ou o `title`) fica entre o
    menu e as ações quando cabe.

31. **Falta `tabular-nums` no papel de cartaz.** Tela: Lista (código da
    música). O `text-heading` já usa a fonte de display; só os algarismos não
    são tabulares. Porta: `--text-heading--font-variant-numeric` (e o mesmo
    nos outros papéis), lido pelo `typography.css`.

32. **Cor de reserva declarativa no `Image`.** Telas: Lista e Sala. Pelo
    slot `fallback`, o `Avatar` com cor livre fica pequeno no meio da placa
    cinza do `Image` (parecia imagem quebrada). A tela passou a usar o
    `Avatar` direto, quadrado (`rounded="lg"`). Atalho proposto:
    `fallbackColor` no `Image`, que pinta a placa inteira.

33. **`isExternalHref` não é público.** O `linkRenderer` de um roteador por
    hash precisa saber o que sai do app, e o app repete a regra. Porta:
    `isExternalHref` em `helpers`.

34. **Atributo nativo do `input` no campo convencional.** Tela: Sala (nome
    na fila, `maxLength`). O tipo não aceita esse atributo, e a prova usou
    `counter={20}`, que conta mas não limita. Porta: `slotProps.input` (ou o
    repasse de `maxLength`, `autoComplete` e `enterKeyHint`) no campo
    convencional.

35. **O `AvatarGroup` pequeno corta as iniciais.** Tela: Sala ("Na sala
    agora", `size="sm"`): "AP" fica apertado. Porta: no `xs` e no `sm`, uma
    inicial só.

36. **O `onChange` do `CheckboxField` em grupo não infere o tipo.** Tela:
    Administração. Com `options`, o parâmetro sai `any` implícito, e o app
    anota `unknown`. Porta: o tipo do valor segue `options` (array de
    `value`).

37. **O peso do título do `ListItem` não tem token.** Classe B. Lista
    (linha de música).
    - Canvas: título 16/600.
    - Kit: 500 fixo; só muda por `classNames`.
    - Porta: `--list-item-title-weight` (e o papel do título).

38. **O `Avatar` não tem papel de fonte para as iniciais.** Classe B. Lista
    (artistas) e Administração (pessoas).
    - Canvas: iniciais em cartaz (Anton).
    - Kit: as iniciais saem na fonte do texto, 600.
    - Porta: `--avatar-font-family` (e o peso).

39. **O `prependIcon` do `Card` não contém um avatar.** Classe C. Perfil.
    - Kit: a placa do ícone tem 40 px; um `Avatar` maior transborda por cima
      do título.
    - Hoje: o avatar vai no tamanho `md`.
    - Porta: a placa mede o conteúdo quando ele não é um ícone, ou avisa em
      dev.

40. **A casa da mídia do `ListItem` recorta com raio fixo.** Classe C. Lista
    (Recentes da barra lateral).
    - Canvas: capas quadradas arredondadas também pequenas (36 px, raio 10).
    - Kit: a casa da mídia (`media` e `cover`) recorta com `--radius-md`
      (18 px com o fator 1,5 do tema), mesmo com `mediaFrame="none"`. Em
      40 px, a capa vira um círculo, e o `rounded` do `Avatar` não vale.
    - Hoje: as pessoas da administração usam a capa de 56 px, onde o raio
      fica perto do canvas; os Recentes (40 px) saem redondos.
    - Porta: o raio da casa segue o tamanho (proporcional) ou o `rounded` da
      lista, e o `mediaFrame="none"` não recorta.

41. **O `Card` tonal dentro de outro tonal repete o sumiço do selo.** Classe C.
    Sem tela hoje (achado da lacuna 9).
    - Kit: o `Card` tonal sobe o tonal neutro dos filhos um degrau
      (`--secondary-raised`, hover no `--accent-raised`). O cartão tonal de
      dentro pinta o próprio fundo com esse degrau, e os filhos dele leem o
      mesmo valor: o chip e o avatar tonais somem de novo.
    - Hoje: nenhuma prancha aninha cartões tonais.
    - Porta: o degrau relativo ao fundo em volta (`--surface` com
      `color-mix`), ou um segundo degrau no tema.

## Conferidas e descartadas

- **Grade de métricas:** `Row` e `Col` têm tabelas de contêiner. No conteúdo
  principal, seguir a tela é o certo.
- **`ButtonToggle` na drawer:** a barra já rola, com esmaecimento. O corte
  da captura anterior vinha do `dist` velho.
- **`Highlight` e o foco do `underlined`:** estão sendo corrigidos no pacote
  nesta onda e ficam fora daqui.

## Fontes

O Inter e o Anton entram por Google Fonts (`lista.html`). O
`@fontsource-variable/inter` existe no workspace, mas instalá-lo no
playground pede rede (o `pnpm install --offline` falha na checagem da cadeia
de suprimentos). O Anton não tem pacote no workspace. Sem rede, cai no Impact
e na fonte do sistema.
