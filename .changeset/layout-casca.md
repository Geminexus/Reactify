---
"@geminexus/reactify": minor
---

Layout e casca: peças de largura e grade responsivas, dois estilos de casca e correções na Drawer, no Autocomplete, na navegação e no SplitLayout.

- **Quebra:** a `AppBar` passa a ser `variant="docked"` por padrão (faixa inteira com fio embaixo). A pílula de antes agora é `variant="floating"`.
- **Quebra:** o título da `AppBar` é um `div` (`data-slot="app-bar-title"`), não mais um `p`. A `BottomNav` não aceita mais `children` no tipo; antes eles sumiam sem aviso.
- **Quebra:** `Page width="contained"` e `"narrow"` limitam o conteúdo, e as calhas ficam fora do limite: a página fica até 64px mais larga no desktop. A variável `--row-gap` da `Row` virou `--row-gap-x` e `--row-gap-y`.
- **Quebra:** dentro do `AppShell`, no celular, a `Drawer` `location="end"` sai do grid e fica fechada até `useAppShell()?.setEndOpen(true)`. O app que tem drawer `end` precisa de um botão que a abra (o `endButton` da `AppBar`).
- **Quebra:** a mensagem `createOption` mudou de papel: era a dica (“Enter adiciona …”) e agora é o rótulo do item da lista (“Criar “texto””). Quem sobrescreve `messages` precisa atualizá-la.
- **Quebra:** `NavItem` ganhou `NavAction` (`type: "action"`). Código que separa o item com `!isNavGroup(item)` e lê `item.href` não compila mais: use `isNavLink(item)`.
- **Quebra:** o `stickyOffset` padrão do `SplitLayout` passa a somar a altura do cabeçalho preso da `Page` (`--page-header-height`) aos 4 × `--spacing`. Um valor explícito continua valendo como veio.
- **Quebra:** no celular, dentro do `AppShell`, o `onOpenChange` da `Drawer` `start` passa a disparar quando o shell abre e fecha a drawer (antes, só no fechamento pela própria drawer). Em qualquer largura, ele avisa também o que o shell abre (botão da `AppBar`, `setEndOpen(true)`).
- **Quebra:** o `open` controlado de uma `Drawer` `rail` ou `permanent` dentro do `AppShell` não abre mais a temporária do celular: só a de `mode="temporary"` empurra o `open` para o shell. No desktop, o rail `start` volta a seguir `open` e `defaultOpen` (a expansão fixa).
- `Container` novo (`components/shell/row/row`): `width` `full`, `contained` ou `narrow`, com calhas e `render`.
- `Row` e `Col`: `align`, `justify`, `gap` (com `x` e `y`) e `cols` responsivos, e `alignSelf` na `Col`. A `Stack` usa o mesmo vocabulário, com `justify` `center`, `around` e `evenly`, `align` `baseline` e `gap` responsivo. Stack, Row e Col aceitam `render` (uma lista vira `render={<ul />}`).
- `AppShell variant="inset"`: as regiões viram painéis arredondados a 8px um do outro. No celular, `inset` vira `flat`. `AppShell scroll="document"`: no celular, o documento rola em vez do `main`, e a barra de endereço do navegador recolhe.
- `AppBar`:
  - `children` entre o título e as ações (parte `content`);
  - `menuButton="always"` esconde ou fixa a drawer também no desktop;
  - `endButton` abre a drawer do fim no celular.
- `useAppShell()` documentado no guia do pacote. No desktop, a navegação `start` tem um estado por modo: `railPinned`/`setRailPinned` (o rail fixo expandido) e `startHidden`/`setStartHidden` (a permanente escondida), e a temporária usa `open`/`setOpen` em qualquer largura. Com `mode` responsivo, a troca de breakpoint não leva o estado de um modo para o outro.
- `AppBar menuButton="always"` com a drawer `start` temporária no desktop abre a temporária; fora de um `AppShell` com drawer `start`, avisa no console em desenvolvimento.
- Variáveis `--shell-sticky-top` e `--shell-sticky-bottom` na raiz do `AppShell` (a app bar presa e a folga da `mobileNav` com `scroll="document"`; `0px` com o `main` rolando), somadas ao `sticky` do cabeçalho da `Page`, da `SaveBar`, do rodapé da `DataTable` e do `SplitLayout`.
- `AppShell variant="inset"`: a região sem nada (a permanente escondida) não deixa faixa de 8px.
- `Drawer`:
  - `header` e `footer` aceitam função de `{ collapsed }`, e no rail recolhido ficam centralizados;
  - `expandOnHover` e `mode` responsivo;
  - a drawer `end` vira temporária no celular, com o estado no shell;
  - `onOpenChange` dispara também quando o shell fecha a drawer;
  - o rodapé virou `flex flex-col`.
- Autocomplete com `allowCreate`: o item "Criar “texto”" aparece na lista e pode ser destacado. A opção criada continua na lista, marcada, e o filtro a acha. Com `multiple`, a lista segue aberta para a próxima.
- Navegação:
  - `icon` opcional em `NavLink` e `NavGroup`;
  - `disabled` e `target` no `NavLink`;
  - item de ação (`type: "action"`, com `onSelect`).
- `SplitLayout` com `sticky` para abaixo do cabeçalho preso da `Page` (`--page-header-height`).
