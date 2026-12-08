---
"@geminexus/reactify": minor
---

Configuração do kit em tempo de execução.

- `createKit` monta a configuração visual do app (escala, raios, tamanho, densidade) e entra no `<KitProvider kit>`. Em tempo de execução, `useKitConfig` e `updateConfig` leem e trocam a configuração, e `onConfigChange` avisa o app de cada troca.
- A pessoa ganha preferências próprias, gravadas no navegador: `useKitPreferences` controla tema, tamanho (`small`, `default`, `large`, `x-large`) e densidade.
- Script da primeira pintura, para a UI nascer já no tema, tamanho e densidade certos, em três formas: `kitScript` (texto), `<KitScript nonce>` e `@geminexus/reactify/kit-init.js` (arquivo, para CSP estrita). O `themeScript` continua funcionando e agora também aplica o `kit-size` e o `kit-density` gravados.
- **Mudança visível:** a UI fica ~6,7% maior abaixo do breakpoint de celular; para manter o tamanho anterior, `createKit({ scale: 1 })`.
- O `--spacing` e o texto passam a ser multiplicados por `--kit-scale`: o código do app que usa `p-*` e `text-*` também escala.
- Os raios passam a ser em rem e escalam com a interface (`--kit-radius-factor`).
- Sem `density` (nem `KitDefaults`), `DataTable`, `Chip`, `ChipGroup`, `Alert`, `Pagination`, `ButtonToggle`, `List` e o `Skeleton` de tabela seguem a densidade da subárvore (`data-density` do ancestral e `data-kit-density` do `<html>`), como já faziam os campos, o `Card` e o `ListItem`. A `List` em linhas, sem densidade nenhuma, continua no `comfortable`.
- O `defaults.global.density` do provider raiz agora chega por CSS (`data-kit-density`), sem render extra.
- No celular, o selo de situação do cartão da `DataTable` quebra o texto em vez de sair cortado no tamanho `x-large`, e o seletor de ordem desce para a linha de baixo. O rótulo da `BottomNav` segue a escala do breakpoint, mas não cresce com o degrau de tamanho da pessoa (`large` e `x-large` não o aumentam; `small` ainda o reduz), e o espaçamento da barra (margem, respiro lateral, vão e distância do fim da tela) segue a mesma regra, para os cinco caberem inteiros em 390px; ele quebra em até duas linhas e os ícones ficam na mesma linha.
