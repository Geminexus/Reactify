## Resumo

<!-- 1-3 linhas: o que muda para quem usa o kit, e por quê. -->

Closes #

## Mudanças

-

## Validação

<!-- Cole a saída relevante. Se algo FALHOU, destaque aqui em vez de omitir:
     PR verde enganoso é pior que PR vermelho honesto. -->

- [ ] `make gate:full` rodado localmente (sem CI)
- [ ] Changeset em `.changeset/`, se mudou `packages/reactify` (até a primeira publicação não há changeset; o `gate:changeset` fica fora do `gate:full` e se religa na publicação)
- [ ] Link da revisão de UI (`/ui-review`), se a mudança é visível
- [ ] Peça nova ou mudada segue as Regras de API do `AGENTS.md`

## Critérios de aceite

<!-- Passos que o revisor segue para validar o comportamento. -->

- [ ] Dado <contexto>, quando <ação>, então <resultado>
- [ ] <caso de borda>

## Documentação

- [ ] Stories e guia do consumidor (`packages/reactify/AGENTS.md`) atualizados, ou marcado aqui por que não se aplica
