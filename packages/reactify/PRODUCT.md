# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Três públicos com o mesmo peso:

- **Dev experiente**, que monta telas de produto em React e quer achar a peça,
  a prop e o código de exemplo rápido, copiar e seguir.
- **Quem está começando**, que precisa de um caminho guiado: instalar, montar a
  primeira tela, entender o padrão do kit.
- **Agentes de IA**, que escrevem código com o kit e leem a doc em texto
  (`AGENTS.md` do pacote, `llms.txt`, API em JSON). Não podem chutar import,
  peça nem prop.

## Product Purpose

O Reactify (`@geminexus/reactify`) é um kit de UI genérico para React:
componentes prontos que aceleram qualquer produto e customização em camadas
para encaixar em qualquer sistema. O site de docs é a única vitrine pública:
a doc é o que vende, e exemplo ruim faz ninguém adotar. Sucesso é alguém
(gente ou agente) montar uma tela real com o kit sem precisar perguntar nada.

## Positioning

Schema-driven, mas usável do jeito convencional: a mesma peça funciona por
configuração (FormBuilder, colunas, `ActionConfig`) ou por componentes
soltos. Customização em camadas (tokens → `KitDefaults` → props →
`className`/`classNames` por parte → `slots` → primitivos). Feito para
agentes: nomes previsíveis, TSDoc completo, erros explícitos em dev, textos
para máquina gerados do mesmo dado da página.

## Operating Context

O dev lê a doc ao lado do editor, enquanto monta uma tela: pula direto para a
peça, testa opções no playground, copia o exemplo. O iniciante segue a seção
Começar em ordem. O agente lê o `.md` da página ou o JSON da API.

## Capabilities and Constraints

- Site feito com o próprio kit (casca, navegação, busca), em pt-BR por
  padrão, com estrutura pronta para outros idiomas.
- Exemplos usam domínio genérico: pedidos, clientes, produtos, faturas,
  tarefas, entregas, estoque.
- AA nos temas claro e escuro; nada cortado em 390, 820 e 1440.
- O repositório é privado até a primeira versão; npm e Pages ainda não
  publicados.

## Evidence on Hand

Não há depoimentos, clientes, números de uso nem benchmarks. Não inventar
nenhum.

## Product Principles

1. O caso comum cabe em uma linha; a customização existe quando precisa.
2. Mostrar antes de explicar: pouco texto, exemplos de caso real.
3. Gente e agente pesam igual.
4. Nada falha em silêncio.

## Accessibility & Inclusion

WCAG AA nos dois temas; teclado e leitor de tela em toda peça; toque e corte
conferidos em 390.
