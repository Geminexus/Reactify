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

As resolvidas na onda B saíram desta lista (estão nos changesets
`lista-lacunas-onda-b` e `lista-e8-densidade-padroes-mecanismos`). As telas
ainda não usam as portas novas: a troca fica para a sessão guiada.

## Alto impacto

1. **O botão tem 40 px no desktop.** Classe B. Todas as telas.
   - Canvas: botões de 48 a 56 px e campos de 54 px.
   - Kit: o `Button` `lg` (padrão do app) dá 48 px no celular e 40 px a
     partir de `sm`, e o botão não segue a densidade. O campo já tem a
     altura de cada densidade por token (`--density-<densidade>-field-height`),
     que o tema troca no CSS.
   - Porta: tamanho `xl` no botão (ou a altura do botão por token).

## Médio impacto

2. **O cartão não serve de grupo de lista.** Classe B. Administração.
   - Canvas: grupo tonal de raio 28 e respiro de 6 px, com as linhas de
     ponta a ponta.
   - Kit: o `Card` `compact` ainda deixa 24 a 32 px de respiro em volta da
     `List`.
   - Porta: `variant="tonal"` na própria `List` (grupo), ou `density` de
     respiro zero no `Card`.

3. **A mídia do `Card` horizontal estica até a altura do cartão.** Classe
   B. Lista no celular (destaque).
   - Canvas: capa quadrada de 96 px ao lado do título.
   - Kit: a coluna da mídia ocupa a altura toda, e a capa vira um retângulo.
   - Hoje: no celular, a capa vai no `slots.header`, ao lado do título.
   - Porta: `mediaSize` (ou `aspect`) na mídia do cartão horizontal.

4. **A `Page` não tem sobretítulo nem fundo de cabeçalho.** Classe B.
   Lista no desktop e Sala.
   - Canvas: sobretítulo em caixa-alta acima do título e, no desktop, a
     faixa do cabeçalho em degradê.
   - Hoje: o sobretítulo sai pelo `slots.header` com `renderDefault`. O
     degradê pede CSS do app e ficou fora.
   - Porta: `eyebrow` na `Page`, e um fundo de cabeçalho por token.

5. **A `Page` não tem largura de coluna estreita.** Classe B. Sala
   (entrada).
   - Canvas: coluna centrada de 520 px.
   - Kit: o `width` da `Page` tem `full`, `contained` e `narrow`; o `narrow`
     dá cerca de 768 px.
   - Porta: um degrau menor (`compact`, cerca de 32 rem), ou largura por
     token.

6. **O marcado do `ButtonToggle` tonal afunda no escuro.** Classe C. Lista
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

7. **O peso do título do `ListItem` não tem token.** Classe B. Lista
   (linha de música).
   - Canvas: título 16/600.
   - Kit: 500 fixo; só muda por `classNames`.
   - Porta: `--list-item-title-weight` (e o papel do título).

8. **O `Avatar` não tem papel de fonte para as iniciais.** Classe B. Lista
   (artistas) e Administração (pessoas).
   - Canvas: iniciais em cartaz (Anton).
   - Kit: as iniciais saem na fonte do texto, 600.
   - Porta: `--avatar-font-family` (e o peso).

9. **O `prependIcon` do `Card` não contém um avatar.** Classe C. Perfil.
   - Kit: a placa do ícone tem 40 px; um `Avatar` maior transborda por cima
     do título.
   - Hoje: o avatar vai no tamanho `md`.
   - Porta: a placa mede o conteúdo quando ele não é um ícone, ou avisa em
     dev.

10. **A casa da mídia do `ListItem` recorta com raio fixo.** Classe C. Lista
    (Recentes da barra lateral).
    - Canvas: capas quadradas arredondadas também pequenas (36 px, raio 10).
    - Kit: a casa da mídia (`media` e `cover`) recorta com `--radius-md`
      (18 px com o fator 1,5 do tema), mesmo com `mediaFrame="none"`. Em
      40 px, a capa vira um círculo, e o `rounded` do `Avatar` não vale.
    - Hoje: as pessoas da administração usam a capa de 56 px, onde o raio
      fica perto do canvas; os Recentes (40 px) saem redondos.
    - Porta: o raio da casa segue o tamanho (proporcional) ou o `rounded` da
      lista, e o `mediaFrame="none"` não recorta.

11. **O `Card` tonal dentro de outro tonal repete o sumiço do selo.** Classe C.
    Sem tela hoje (achado do tonal sobre tonal, já resolvido).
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
