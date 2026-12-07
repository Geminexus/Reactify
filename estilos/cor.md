# Cor

Papel frio, tinta azul-marinho e o azul da marca, com o teal nos detalhes. Toda cor é um papel, nunca um valor solto, e todo par passa AA nos dois temas.

As cores vivem em `foundations/tokens.css`, em OKLCH, com um bloco para o tema claro e outro para o escuro. Use sempre o papel (`bg-primary`, `text-muted-foreground`), nunca um valor solto.

## Papéis

## Marca

A marca é o azul `#087CF0`: o foco, o link, a seleção e a única cor de ação. O fundo do botão principal (`--primary`) é o mesmo azul, um pouco mais escuro, para passar 4,5:1 com o texto branco. O teal `#00CBB9` (`--brand-accent`) é só marca pequena e decorativa, nunca texto nem ação; o texto teal usa `--brand-accent-foreground`, que passa AA sobre o fundo e o cartão nos dois temas.

## Estados

Cada estado tem o par fundo e texto (`--state-*` e `--state-*-foreground`) e um sólido para a variante `flat`. O andamento é índigo, longe do azul da ação e do erro. Cada um vem com ícone e rótulo: a cor nunca fala sozinha.

## Trocar a marca

Uma variável muda o botão principal, o link, o foco e as marcas pequenas. O kit deriva o resto dela em cada tema, e o texto do botão vira branco ou preto conforme o fundo.

Duplicar
Ver o pedido 4F2A9C

## Tema escuro

Azul-noite com texto de papel frio. Os mesmos papéis, com o par de cada um ajustado para AA.

Fatura 2026-0412
Farmácia Vida Nova · vence em 12/12/2026

## Contraste

Todo par de texto e fundo passa 4,5:1; marca que não é texto (foco, acento, borda de campo) passa 3:1 e aparece como um fio. A razão é calculada agora, no tema em vigor: troque o tema na barra do topo. A lista é a mesma de `foundations/contrast.ts`, que o teste do kit confere nos dois temas: par novo entra lá e aparece aqui.
