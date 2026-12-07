# Perguntas frequentes

Estilo que não aparece, idioma, marca, ícones, tema escuro e os navegadores que o kit pede.

## Os componentes aparecem sem estilo

O kit não traz CSS pronto: o Tailwind do app gera as classes lendo o código do pacote. Confira se o CSS de entrada importa o `tailwindcss` e o `@geminexus/reactify/styles/theme.css`, nessa ordem, e se o app usa o Tailwind 4. Veja [Instalação](https://geminexus.github.io/Reactify/comecar/instalacao.md#carregue-o-tema).

## O texto sai na fonte do sistema

As fontes ficam fora do tema. Instale `@fontsource-variable/inter` e `@fontsource-variable/jetbrains-mono` e importe as duas no CSS de entrada.

## Preciso mesmo do `KitProvider`?

Sem ele as peças desenham, com textos em pt-BR e links `<a href>` comuns, mas o `confirm()` rejeita, a navegação não marca sozinha o item ativo e o `useTheme()` falha. Monte-o uma vez, na raiz, dentro do router.

## Importo pela raiz ou pelo subcaminho?

Pela raiz: `import { Button, DataTable } from "@geminexus/reactify"`. O bundler descarta o que não é usado, e o realce de código e o Markdown carregam sob demanda. Os subcaminhos importam o mesmo módulo. No Next.js, ligue o `optimizePackageImports` ([Instalação](https://geminexus.github.io/Reactify/comecar/instalacao.md#nextjs)).

## Como troco a cor da marca?

Uma variável no CSS: `:root { --brand: <cor>; }`. O kit deriva dela o botão principal, o link e o foco nos dois temas. Veja [Cor](https://geminexus.github.io/Reactify/estilos/cor.md).

## Como troco o idioma e a moeda?

Pelo provider: `locale` muda os textos do kit, os números, as datas e o calendário juntos; `currency` dá a moeda. Para outra língua ou outro texto, passe `messages`. Veja o [KitProvider](https://geminexus.github.io/Reactify/componentes/kit-provider.md).

## Posso usar outra biblioteca de ícones?

Pode. Toda prop de ícone recebe um `ReactNode` (`prependIcon={<PlusIcon aria-hidden />}`), de qualquer biblioteca, e o kit dimensiona o ícone por CSS. Os ícones que o próprio kit desenha (fechar, carregar, voltar) se trocam por papel na prop `icons` do provider.

## A página pisca no tema claro antes do escuro

Ponha o `themeScript()` num `<script>` do `<head>`: ele aplica o tema gravado antes da primeira pintura. Se trocou a chave no provider (`themeStorageKey`), passe a mesma ao script: `themeScript({ storageKey })`.

## A validação do formulário não pega

Quase sempre são duas cópias do Zod ou do React Hook Form no app. O kit os tem como pares: instale uma versão só, a do app.

## Quais navegadores o kit atende?

Os que entendem cor relativa do CSS, que deriva a marca: Chrome 119, Firefox 128 e Safari 16.4 em diante.
