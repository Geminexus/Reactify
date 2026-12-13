# KitProvider

A fronteira do kit com o app: os textos, o tipo de link, o locale, os
ícones e o tema.
Monte uma vez na raiz do app. Sem provider, o kit usa os padrões (pt-BR e
`<a href>`). Drawer, BottomNav, List, Breadcrumbs e as ações com `href` (ActionBar,
ActionMenu, CommandPalette) desenham o link pelo `linkRenderer`.

O tema vai como classe (`.light` ou `.dark`) no `<html>`; `useTheme` lê e
troca. Para a primeira pintura sair no tema, no tamanho, na densidade e na
marca certos, ponha o `KitScript` (de `lib/theme`), com a mesma config, no
`<head>`. Sob CSP, use o `nonce` ou o arquivo `kit-init.js`. O `themeScript()`
segue valendo, só para o tema.

`kit` (de `createKit`) traz a config do app numa vez só; `preferences`
guarda as escolhas da pessoa; `useKitConfig()` troca a config em tempo de
execução e `onConfigChange` avisa o app de cada troca.

Aninha: um `KitProvider` dentro de outro herda dele cada campo que não
passa (mensagens e ícones chave a chave) e vale só na própria subárvore,
como um quadro em outro locale. O tema continua o do app (ver `theme`).

Monta também o host do `confirm()`, só no provider da raiz (como o tema): o
`confirm()` usa as mensagens e os ícones dele. Sem provider, `confirm()`
rejeita. O `Toaster` também é montado aqui, só na raiz (configure por
`toaster`; `false` não monta). E monta o provider das dicas: os `Tooltip`
de dentro formam um grupo (depois de uma dica abrir, a vizinha abre sem
atraso). Os objetos (`messages`, `icons`, `defaults`,
`display`, `toaster`) podem ir inline, desde que não tragam função inline
(mensagem-função, callback): essas, e o `linkRenderer`, passe estáveis.

```tsx
import { KitProvider } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `messages` | `Partial<KitMessages> \| KitMessagesByLocale` | — | Mensagens a trocar. Sem `messages`, o `locale` escolhe o catálogo que o kit traz (pt-BR e en-US; outro locale fica em pt-BR, com um aviso no console). Um objeto parcial troca textos sobre o catálogo do `locale` (ou sobre as do provider de fora, sem `locale`). Um mapa por locale (`{ "es-ES": { retry: "Reintentar" } }`) usa a entrada do `locale` (a exata ou a da mesma língua) sobre o catálogo embutido do locale (o en-US para `en-*`); sem catálogo, o que falta cai em pt-BR. Mapa e objeto parcial não se misturam: em desenvolvimento, um objeto com chaves de mensagem e de locale juntas avisa. Num provider aninhado: sem `locale` novo, herda as mensagens de fora (o objeto parcial entra por cima). Com `locale` novo, vale o catálogo do novo locale (as trocas parciais de fora não passam), e o mapa por locale do provider de fora continua valendo, sobre o embutido daquele locale. |
| `linkRenderer` | `LinkRenderer` | — | Link do router do app; sem ele, o do provider de fora ou `<a href>` comum. Passe uma função estável (`useCallback` ou fora do componente): uma nova a cada render recria o contexto do kit e redesenha tudo que o lê. |
| `locale` | `string` | — | Locale da formatação (números, datas, ordenação). Sem ele, o do provider de fora ou `"pt-BR"`. |
| `dateLocale` | `DayPickerLocale` | — | Locale do calendário (`react-day-picker/locale`), para uma língua que o kit não traz. Vence o que o `locale` escolheria. |
| `currency` | `string` | — | Moeda (ISO 4217) do formato `currency` e do campo de moeda. Sem ela, a do provider de fora ou `"BRL"`. |
| `theme` | `KitTheme` | `"system"` | Tema do app quando não há escolha gravada. Padrão `system`, que segue o `prefers-color-scheme` e acompanha a troca do sistema. A escolha feita por `useTheme().setTheme` fica gravada e vence esta prop ao recarregar; trocar a prop depois de montar troca a escolha (sem gravar). Para a prop ser a única fonte (prop controlada: tema fixo, ou escolha guardada pelo app em outro lugar), passe `themeStorageKey={null}`. Só vale no provider da raiz: o aninhado ignora `theme` e `themeStorageKey` e segue o tema do app. Para outro tema numa subárvore, use `ThemeScope`. |
| `themeStorageKey` | `string \| null` | `"kit-theme"` | Chave da escolha no `localStorage`. Padrão `"kit-theme"`. `null` não grava nem lê: a escolha vive só na memória (o app guarda em outro lugar, como o perfil da pessoa, e passa pela prop `theme`). Ignorada no provider aninhado. |
| `defaults` | `KitDefaults` | — | Padrões de props do app inteiro: `global` para o vocabulário comum (`variant`, `density`, `rounded`) e uma chave por componente (`{ Button: { variant: "tonal" } }`). Perdem para a prop escrita no uso e para todo `KitDefaults` da árvore; a precedência completa está no tipo `KitDefaults` (`lib/kit-defaults`). Na chave do componente cabem também `className` (a raiz) e `classNames` (as partes, `{ Card: { classNames: { title: "…" } } }`). Essas classes não são substituídas: somam às dos `KitDefaults` e às da instância, e no conflito vence a mais interna. As props de valor (`variant` etc.) e os `slots` são substituídos pelo nível mais específico que os define. Um `KitProvider` aninhado não recomeça os padrões: os `defaults` dele entram como mais um nível, dentro dos `KitDefaults` de fora, e os vencem. Para mudar padrões numa subárvore, prefira `KitDefaults`. O objeto pode ir inline: enquanto o conteúdo for igual (comparado em profundidade), o kit não redesenha nada. Função inline (um `render`, um callback) muda a cada render: passe-a estável. |
| `icons` | `Partial<KitIcons>` | — | Ícones a trocar, por papel (`{ close: <XIcon /> }`); os que faltam ficam no padrão (lucide). O ícone precisa desenhar um `<svg>`: o kit o dimensiona por CSS em cada lugar, e o tamanho é decisão dele: o provider tira do `className` do ícone as classes de tamanho (`size-*`, `w-*`, `h-*`, com ou sem variante) e guarda as demais (cor, giro). Passe o ícone decorativo. As chaves e onde cada uma aparece estão no tipo `KitIcons` (`lib/icons`). O objeto pode ir inline. |
| `currentPath` | `string` | — | O caminho da página aberta, do router do app (`/pedidos/42`; a query e o hash são ignorados). Com ele, a `Drawer`, a `BottomNav` e as `Tabs` por `href` marcam o item ativo sozinhos, sem `activeId`: vale o `href` mais longo que é o caminho ou um prefixo dele (`exact` no item exige o caminho inteiro). O `activeId` escrito no uso vence. Sem ele, o do provider de fora. Para ler a rota numa peça, use `useCurrentPath()` (de `helpers`): ela não está no `useKit()`. |
| `display` | `{ mobileBreakpoint?: KitBreakpoint; }` | — | A tela. `mobileBreakpoint` é o breakpoint do celular do app inteiro (padrão `md`, 768px): o `Dialog` abre como sheet abaixo dele, o `Sidebar` vira gaveta e o `AppShell` vira a casca de celular (a prop `mobileBreakpoint` do `AppShell` e o `KitDefaults` vencem). Sem ele, o do provider de fora. |
| `toaster` | `ToasterProps \| false` | — | Configuração do `Toaster` que o provider da raiz monta (`position`, `duration` etc.; padrão `{}`). `false` não monta: o app monta o dele. Um `<Toaster />` do app dentro do provider não desenha nada e avisa no console. Ignorada no provider aninhado. |
| `kit` | `KitConfig` | — | A configuração do app escrita uma vez, de `createKit`. Cada chave dela vale como a prop solta de mesmo nome, que a vence; a troca feita por `useKitConfig().updateConfig` vence as duas (e é descartada quando muda o valor-base efetivo da chave: a prop solta, ou o `kit` quando não há prop). As chaves visuais (`brand`, `radius`…) só valem no provider da raiz; no aninhado avisam e são ignoradas. |
| `preferences` | `KitPreferencesConfig` | — | Como o kit lê e grava as preferências da pessoa (tema, tamanho do texto e densidade): chave de armazenamento, padrões, forma controlada e `onChange`. Vence `kit.preferences`. Só vale no provider da raiz. |
| `nonce` | `string` | — | O `nonce` da requisição (CSP com `script-src 'nonce-…'`). Chega aos scripts do Base UI e ao `KitScript` de dentro do provider; os `<style>` do Base UI ficam desligados (a regra vem no `theme.css`). Só vale no provider da raiz: o aninhado herda. Não entra no `createKit`, pois muda a cada requisição. Não monte um `CSPProvider` do Base UI por fora: o do kit o substitui. |

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onConfigChange` | `(config: KitConfig, changed: ReadonlyArray<keyof KitConfig>) => void` | Chamada pelo `updateConfig` e pelo `resetConfig` quando há chave trocada (patch vazio e reset sem trocas não chamam), com a config em vigor e as chaves trocadas. Não é chamada quando uma prop muda. A troca de uma chave é descartada quando muda o valor-base efetivo dela (a prop solta, ou o `kit` quando não há prop). |

## Slots

Sem slots: o conteúdo entra por children e pelas props.

## Partes

Sem partes em classNames: o className vale na raiz.

Tipos do kit citados: [KitBreakpoint](https://geminexus.github.io/Reactify/api/tipos/KitBreakpoint.md), [KitConfig](https://geminexus.github.io/Reactify/api/tipos/KitConfig.md), [KitDefaults](https://geminexus.github.io/Reactify/api/tipos/KitDefaults.md), [KitIcons](https://geminexus.github.io/Reactify/api/tipos/KitIcons.md), [KitMessages](https://geminexus.github.io/Reactify/api/tipos/KitMessages.md), [KitMessagesByLocale](https://geminexus.github.io/Reactify/api/tipos/KitMessagesByLocale.md), [KitPreferencesConfig](https://geminexus.github.io/Reactify/api/tipos/KitPreferencesConfig.md), [KitTheme](https://geminexus.github.io/Reactify/api/tipos/KitTheme.md), [LinkRenderer](https://geminexus.github.io/Reactify/api/tipos/LinkRenderer.md), [ToasterProps](https://geminexus.github.io/Reactify/api/tipos/ToasterProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/KitProvider.json](https://geminexus.github.io/Reactify/api/KitProvider.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
