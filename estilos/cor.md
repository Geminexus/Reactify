# Cor

Papel frio, tinta azul-marinho e o azul da marca, com o teal nos detalhes. Toda cor é um papel, nunca um valor solto, e todo par passa AA nos dois temas.

As cores vivem em `foundations/tokens.css`, em OKLCH, com um bloco para o tema claro e outro para o escuro. Use sempre o papel (`bg-primary`, `text-muted-foreground`), nunca um valor solto.

## Papéis

## Marca

A marca é o azul `#087CF0`: o foco, o link, a seleção e a única cor de ação. O fundo do botão principal (`--primary`) é o mesmo azul, um pouco mais escuro, para passar 4,5:1 com o texto branco. O teal `#00CBB9` (`--brand-accent`) é só marca pequena e decorativa, nunca texto nem ação; o texto teal usa `--brand-accent-foreground`, que deriva do acento (escurecido no claro, clareado no escuro) e passa AA sobre o fundo e o cartão nos dois temas. Troque o acento e o texto acompanha, sem redefinir o `-foreground`.

O que acompanha a seleção também segue a marca: o hover, o item atual de uma lista e o item ativo da navegação (`--accent` e `--sidebar-accent`) são a marca bem clara no claro e bem escura no escuro.

## Estados

Cada estado tem o par fundo e texto (`--state-*` e `--state-*-foreground`) e um sólido para a variante `flat`. O andamento é índigo, longe do azul da ação e do erro; com uma marca a menos de 30° dele (um violeta, por exemplo), o kit afasta o andamento até 30° da marca, sozinho, também com a marca só em CSS. Cada um vem com ícone e rótulo: a cor nunca fala sozinha.

## Trocar a marca

Uma variável muda o botão principal, o link, o foco e as marcas pequenas. O kit deriva o resto dela em cada tema, e o texto do botão vira branco ou preto conforme o fundo.

Duplicar
Ver o pedido 4F2A9C

### Marca perto do erro

O vermelho é o erro (o tijolo de `--destructive` e `--state-danger*`), e o erro não muda de cor para fugir da marca. Com uma marca vermelha ou laranja, o botão principal pode ler como ação destrutiva: o `createKit` (e o `updateConfig`) avisa no console em dev quando o matiz da `brand` fica a menos de 25° do erro. Escolha outra marca ou redefina `--destructive` e `--state-danger*` no tema.

A marca escrita só em CSS não gera aviso. Para conferir num teste do app, `checkThemeHues` (de `@geminexus/reactify/foundations/theme-contrast`) devolve as colisões com o erro e com o andamento; lista vazia é marca sem colisão:

```ts
import { checkThemeHues, kitThemeValues } from "@geminexus/reactify/foundations/theme-contrast";

// Um vermelho de marca perto do tijolo do erro.
export const collisions = checkThemeHues({ ...kitThemeValues.light, brand: "#e11d48" });
// → [{ token: "destructive", brandHue: 17.6, tokenHue: 40, distance: 22.4 }]
```

## Neutros

Fundo, tinta, cartão, borda e sombra saem de uma terceira entrada, `--neutral`. O padrão é o azul da marca padrão, então trocar a marca não mexe nos neutros. Para tingi-los pela marca, aponte a entrada para ela:

```css
:root {
  --brand: #0f766e;
  /* Os neutros (fundo, tinta, cartão, borda, sombra) tingidos pela marca. */
  --neutral: var(--brand);
}
```

Cada neutro guarda a luminosidade do tema e tem um teto de croma baixo: a tinta segue legível com qualquer marca, e uma entrada menos saturada dá um neutro mais cinza (croma 0, cinza puro).

O `var(--brand)` resolve onde o `--neutral` é declarado. Declarado só no `:root`, um `ThemeScope` com outra `--brand` muda a ação, mas não os neutros. Para os neutros seguirem a marca do escopo, declare a entrada também nos blocos de tema:

```css
:root,
.light,
.dark {
  --neutral: var(--brand);
}
```

## Link e destaque

O link do kit (o utilitário `link`, o `Button` `plain`, o link do `Markdown` e o da célula da `DataTable`) tem a cor da tinta (`--link`) e o sublinhado no `--link-decoration`, que é o `--ring`: a marca ajustada para 3:1 sobre o fundo, o cartão e o `muted`. Com uma marca clara, como um amarelo, o sublinhado continua visível. Para o link na cor da marca, no CSS de entrada, depois do `theme.css` (o kit declara o `--link` nos mesmos seletores, e vence o que vem depois):

```css
/* Depois do `theme.css`: o kit declara o `--link` nos mesmos seletores. */
:root,
.light,
.dark {
  --link: var(--primary-outline);
}
```

O destaque de texto (`--text-highlight`, com o texto em `--text-highlight-foreground`) é a tinta clara da marca, no claro e no escuro. A camada base opcional o aplica ao `<mark>` (veja [Tipografia](https://geminexus.github.io/Reactify/estilos/tipografia.md#camada-base-opcional)). O destaque é só visual: o leitor de tela não o anuncia, então diga em palavras o que importa.

## Tema escuro

Azul-noite com texto de papel frio. Os mesmos papéis, com o par de cada um ajustado para AA.

Fatura 2026-0412
Farmácia Vida Nova · vence em 12/12/2026

## Contraste

Todo par de texto e fundo passa 4,5:1; marca que não é texto (foco, acento, borda de campo) passa 3:1 e aparece como um fio. A razão é calculada agora, no tema em vigor: troque o tema na barra do topo. A lista é a mesma de `foundations/contrast.ts`, que o teste do kit confere nos dois temas: par novo entra lá e aparece aqui.
