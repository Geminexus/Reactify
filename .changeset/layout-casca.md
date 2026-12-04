---
"@geminexus/reactify": minor
---

Layout e casca: peças de largura e grade responsivas, dois estilos de casca e correções na Drawer, no Autocomplete, na navegação e no SplitLayout.

- **Quebra:** a `AppBar` passa a ser `variant="docked"` por padrão (faixa inteira com fio embaixo). A pílula de antes agora é `variant="floating"`.
- **Quebra:** o título da `AppBar` é um `div` (`data-slot="app-bar-title"`), não mais um `p`. A `BottomNav` não aceita mais `children` no tipo; antes eles sumiam sem aviso.
- **Quebra:** `Page width="contained"` e `"narrow"` limitam o conteúdo, e as calhas ficam fora do limite: a página fica até 64px mais larga no desktop. A variável `--row-gap` da `Row` virou `--row-gap-x` e `--row-gap-y`.
- `Container` novo (`components/shell/row/row`): `width` `full`, `contained` ou `narrow`, com calhas e `render`.
- `Row` e `Col`: `align`, `justify`, `gap` (com `x` e `y`) e `cols` responsivos, e `alignSelf` na `Col`. A `Stack` usa o mesmo vocabulário, com `justify` `center`, `around` e `evenly`, `align` `baseline` e `gap` responsivo. Stack, Row e Col aceitam `render` (uma lista vira `render={<ul />}`).
- `AppShell variant="inset"`: as regiões viram painéis arredondados a 8px um do outro. No celular, `inset` vira `flat`. `AppShell scroll="document"`: no celular, o documento rola em vez do `main`, e a barra de endereço do navegador recolhe.
- `AppBar`:
  - `children` entre o título e as ações (parte `content`);
  - `menuButton="always"` esconde ou fixa a drawer também no desktop;
  - `endButton` abre a drawer do fim no celular.
- `useAppShell()` documentado no guia do pacote.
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
