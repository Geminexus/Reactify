# Como trabalhamos aqui

Vale para todo mundo que mexe neste repositório: pessoa ou agente de IA.

## Fluxo

O fluxo é o do plugin [superpowers](https://github.com/obra/superpowers),
declarado em `.claude/settings.json` (o Claude Code oferece a instalação):

```
brainstorming ──▶ spec ──▶ plano ──▶ execução ──▶ revisão ──▶ PR ──▶ merge
```

1. **Brainstorming** até não sobrar decisão em aberto; termina numa spec.
2. **Plano** (`writing-plans`) com tasks verificáveis. Spec e plano são
   documentos de trabalho e **não vão para o repo**: ficam em `.superpowers/`
   (ignorado pelo git). O que fica é o código, as stories, a doc e o PR.
3. **Execução** (`subagent-driven-development` ou `executing-plans`),
   test-first pela política de [`docs/testing-policy.md`](docs/testing-policy.md).
4. **Revisão** (`requesting-code-review`) e fechamento
   (`finishing-a-development-branch`). O merge é sempre por PR.

Toda mudança vai numa branch a partir de `main`, nunca direto em `main`
(skill `git-workflow`). Mudança visual passa por mockup antes do código e por
`/ui-review` depois.

## Comandos

Tudo pelo `make`, em container: `make help` lista os alvos por escopo
(`escopo:ação`). Primeiro uso: `make setup:init`. Os hooks do git conferem a
formatação e o lint no commit, os termos proibidos na mensagem e rodam
`make gate:full` no push. Não há CI (os workflows ficam atrás da variável
`CI_ENABLED`): o gate local é o que vale.

## Antes de abrir o PR

- [ ] Só o que o plano pediu
- [ ] Correção de bug tem teste que **reproduz** o cenário, visto falhar antes
- [ ] `make gate:full` verde, rodado localmente (sem CI); validação que
      falhou vai destacada no PR
- [ ] Changeset, se mudou `packages/reactify` (até a primeira publicação não
      há changeset; o `gate:changeset` fica fora do `gate:full` e se religa
      na publicação)
- [ ] Nenhuma credencial no diff
- [ ] Stories e guia do consumidor atualizados no mesmo PR
- [ ] Commits em pt-BR (skill `git-commit`); autoria **não** sobrescrita

## Onde está o resto

| O quê                         | Onde                                                         |
| ----------------------------- | ------------------------------------------------------------ |
| Visão geral e primeiro uso    | [`README.md`](README.md)                                     |
| Instruções para agentes de IA | [`AGENTS.md`](AGENTS.md) (o `CLAUDE.md` só o importa)        |
| Guia de quem consome o pacote | [`packages/reactify/AGENTS.md`](packages/reactify/AGENTS.md) |
| Política de testes            | [`docs/testing-policy.md`](docs/testing-policy.md)           |
| Skills do repo                | [`.claude/skills/`](.claude/skills/)                         |
