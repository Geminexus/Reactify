# Lacunas do kit achadas nas telas de prova (onda A)

As telas `lista.html` do playground (Lista, Administração e Sala de festa)
montam o canvas "Lista de músicas" só com tema (`createKit`: marca, raio,
famílias; tokens de papel no `src/lista/theme.css`), `KitDefaults` e
composição de peças. Regra seguida: nenhum `className` em peça do kit, nenhum
seletor de `data-slot`, nenhum `!important`. O app usa `className` só para
pôr um papel de texto do tema (`text-label`, `text-heading`, `text-display`,
`text-title`) em elemento próprio.

Ficam no app, representados por um cartão "No app: …": mapa (Onde cantar),
QR Code da sala (máquina em festa), botão flutuante arrastável da sala,
campo de cor (Aparência) e reordenar a fila por arrasto (controle da máquina).

Abrir: `make playground:up` e `http://localhost:16107/lista.html#/` (Lista),
`#/sala`, `#/admin`, `#/admin/maquinas`, `#/admin/maquinas/m1`. Em `#/perfil`,
"Simular sem conexão" mostra o `banner` do `AppShell`.

Cada item traz a tela, o que o canvas pede, o que o kit dá hoje e a porta
genérica proposta. Ordem: impacto nas 19 pranchas.

## Alto impacto

1. **Rótulos da `BottomNav` quebram no meio da palavra (390).**
   Tela: Lista (celular). Canvas: cinco abas com rótulo curto ("Início",
   "Explorar", "Onde", "Favoritos", "Perfil"). Kit: com cinco itens e o
   "Mais", "Início" vira "Iníci/o", "Favoritos" vira "Favorit/os"; não há
   rótulo curto por item. Porta: rótulo nunca quebra palavra (corta com
   reticências ou reduz o papel), mais `shortLabel` no `NavLink` para a
   `BottomNav` e o rail.

2. **Item do `ScrollRow` não tem largura própria.**
   Telas: Lista (Artistas em alta, Álbuns). Canvas: cartões de largura fixa
   (176 px artista, 150 px álbum). Kit: cada item mede o conteúdo; os
   cartões saem de larguras diferentes e a capa quadrada muda de tamanho.
   Porta: `itemWidth` (token ou valor CSS, por breakpoint) no `ScrollRow`,
   com padrão em `KitDefaults.ScrollRow`.

3. **`meta` do `ListItem` só cabe uma linha.**
   Telas: Lista (linha de música), Sala. Canvas: na ponta, o código grande
   e o pacote embaixo. Kit: o `meta` mora na linha do título; com duas
   linhas ele invade a descrição (as letras se sobrepõem). Hoje o pacote foi
   para a descrição. Porta: a ponta ocupa as linhas do título e da
   descrição (`meta` em coluna própria), ou `metaDescription` no item.

4. **As `actions` da `Page` vão sempre para o menu "…".**
   Telas: Lista (Início), Sala. Canvas: o seletor do sistema ("RAF") e o
   modo do app à vista, ao lado do título; o sino e o "Sair" na sala. Kit:
   sem `primaryAction`, as ações ficam atrás de "…" até em 1440, numa linha
   própria sob o título no celular. Porta: as ações seguem o recolhimento
   da `ActionBar` (à vista enquanto cabem, `overflow`/`priority` por ação)
   e ficam na linha do título.

5. **Campo sem largura própria numa fileira.**
   Telas: Administração (busca + "Filtros"; "Ver como" na barra). Canvas:
   busca e botão de filtros na mesma linha; o "Ver como" na barra do topo.
   Kit: o campo convencional é `w-full` e a `Stack` horizontal quebra; na
   `AppBar` o seletor empurra o botão para baixo. Hoje o "Ver como" foi para
   o rodapé da drawer. Porta: `width` no campo (`"auto"`, token ou valor por
   breakpoint) e `labelPlacement: "hidden" | "inline"` para barras.

6. **Rótulo do campo sempre visível.**
   Telas: Lista (busca), Sala (busca do catálogo), Administração. Canvas:
   a busca em pílula sem rótulo, só o placeholder. Kit: `label` desenha o
   texto acima; sem ele, o nome acessível vira o genérico "Buscar". Porta:
   `hideLabel` (rótulo só para o leitor de tela), padrão por
   `KitDefaults.SearchField`.

7. **Capa de reserva sem cor por item.**
   Telas: Lista, Sala (capas de música e álbum). Canvas: sem foto, a capa é
   um fundo e uma forma no matiz do item. Kit: a reserva do `Image` é o
   mesmo ícone cinza em toda capa. Porta: `fallbackColor` (tom do kit ou cor
   CSS livre, como o `color` do `Avatar`) ou um preset de reserva gerado por
   semente (`fallbackSeed`).

## Médio impacto

8. **`Card` sem cabeçalho centrado nem título em cartaz.**
   Telas: Lista (artista em alta, destaque "Nº 1"). Canvas: artista em
   coluna, centrado; o título do destaque grande, na fonte de display. Kit:
   o `Card` alinha à esquerda e o título é sempre o papel `title`. Porta:
   `align: "start" | "center"` e `titleRole` (ou `size`) no `Card`.

9. **`Card` sem "sobretítulo" (eyebrow) nem `onClick`.**
   Telas: Lista ("Nº 1 mais cantada"), Sala ("Tocando agora"). Canvas: o
   rótulo em caixa alta acima do título; o cartão inteiro abre o detalhe na
   mesma tela. Kit: o rótulo só cabe no corpo, depois do título; o cartão
   inteiro só navega (`href`). Porta: `eyebrow` no `Card` (papel `label`) e
   `onClick` com o mesmo botão esticado do `ListItem`.

10. **`ListItem` por props não desenha a posição da `List ordered`.**
    Telas: Lista (ranking), Sala (fila). Kit: o número sai só no `render`
    por config ou compondo `ListItemPosition` à mão; com `title` por props,
    some em silêncio. Hoje as linhas são compostas por partes. Porta: o
    `ListItem` por props desenha a posição do contexto (e avisa em dev se
    não der).

11. **`Button` sem estado de alternância.**
    Telas: Lista e Sala (favoritar), Sala (sino dos avisos). Canvas: coração
    cheio quando marcado. Kit: o app passa `aria-pressed` nativo e troca o
    ícone e a cor. Porta: `pressed`/`defaultPressed`/`onPressedChange` no
    `Button` (pelo `useControllableState`), com `data-pressed` em
    `buttonStates` e `pressedIcon`.

12. **Papel "número em cartaz".**
    Telas: Lista (código da música), Sala. Canvas: código na fonte de
    display, tabular. Kit: `text-count` é pequeno e na fonte do texto;
    `text-heading` serve no tamanho, mas sem `tabular-nums`. Porta: papel
    `text-figure` (família de display, `tabular-nums`, tamanho por token),
    o mesmo que o valor do `Metric` usa.

13. **`ButtonToggle` estoura a largura da drawer.**
    Tela: Lista (desktop, "Sistema padrão" no rodapé da drawer). Kit: três
    itens não cabem em 256 px e o último é cortado, sem rolagem nem quebra.
    Porta: `block` (itens dividem a largura) e quebra/rolagem com sinal
    quando não cabe.

14. **Largura da `Drawer` `end`.**
    Tela: Lista (detalhe da música no desktop). Canvas: painel de ~360 px.
    Kit: a `Drawer` `end` usa a largura da navegação; o cabeçalho do cartão
    do código quebra ("Código · RAF" em duas linhas). Porta: `width` na
    `Drawer` (token ou valor CSS), com padrão por `KitDefaults.Drawer`.

15. **Par rótulo/valor em texto.**
    Telas: Sala (Máquina, Na sala agora), Administração (Situação, Último
    acesso). Canvas: lista de pares chave/valor. Kit: o `Metric` só aceita
    número; o app monta rótulo + valor com papéis soltos. Porta: peça
    `DescriptionList` (`items: { label, value }[]`, em linha ou coluna por
    breakpoint).

16. **`Button` sem selo de contagem.**
    Tela: Administração ("Filtros" com quantos estão ligados). Kit: o app
    escreve "Filtros · 2" no rótulo. Porta: `badge` no `Button` (a mesma
    contagem do `NavIconBadge`).

17. **Grade de métricas pronta.**
    Tela: Administração (máquinas no ar, festas, sem conexão). Kit: o guia
    pede `@container` + `grid` com classe; a prova usou `Row`/`Col` (que
    segue a tela, não o contêiner). Porta: `MetricGroup` (ou `columns` no
    `Row` por contêiner).

## Baixo impacto

18. **`Highlight` separa a palavra.** Tela: Lista (busca, "Lin" em
    "Linkin"). O respiro do `mark` abre um vão no meio da palavra. Porta:
    sem `padding` horizontal no trecho dentro da palavra.

19. **Foco do `underlined` com canto vivo.** Tela: Sala (busca do
    catálogo). O anel de foco é um retângulo em volta de um campo só com o
    fio de baixo (já anotado na E5). Porta: o anel segue o raio do campo.

20. **`isExternalHref` não é público.** O `linkRenderer` de um roteador por
    hash precisa saber o que sai do app; o app repete a regra. Porta:
    `isExternalHref` em `helpers`.

21. **Atributo nativo do `input` no campo convencional.** Tela: Sala (nome
    na fila, `maxLength`). O tipo não aceita; a prova usou `counter={20}`,
    que conta mas não limita. Porta: `slotProps.input` (ou repasse de
    `maxLength`/`autoComplete`/`enterKeyHint`) no campo convencional.

22. **`AvatarGroup` pequeno corta as iniciais.** Tela: Sala ("Na sala
    agora", `size="sm"`): "AP" fica apertado. Porta: no `xs`/`sm`, uma
    inicial só.
