---
name: git-workflow
description: Fluxo de Git e GitHub deste repositório — branch a partir de `main` (nunca commitar em `main`), changeset quando o pacote muda, conta certa no `gh` e PR com critérios de aceite. Use ao criar branch, commitar, dar push, abrir ou atualizar PR.
allowed-tools: Bash
---

# Fluxo de Git e GitHub

Obrigatório em qualquer interação com Git ou GitHub. A **mensagem** do commit é
assunto do skill `git-commit`; aqui ficam branch, changeset, PR e `gh`.

## 1. Nunca commitar em `main`

Antes de qualquer commit:

```bash
git rev-parse --abbrev-ref HEAD
```

Se der `main`, **pare** e crie a branch antes — nomeada pelo tipo do trabalho,
em kebab-case:

```bash
git checkout -b feat/nome-curto     # feat | fix | docs | chore | refactor | test
```

Merge direto em `main` também não existe: toda mudança vai por PR.

## 2. Changeset quando o pacote muda

Até a primeira publicação não há changeset; o `gate:changeset` fica fora do
`gate:full` e se religa na publicação. Depois dela, todo PR que muda
`packages/reactify` leva um changeset em `.changeset/`. O
`make release:changeset` é interativo (precisa de TTY); sem TTY, escreva o arquivo à
mão, no formato do Changesets:

```markdown
---
"@geminexus/reactify": minor
---

<uma linha em pt-BR: o que muda para quem usa o pacote>
```

`patch` para correção, `minor` para recurso ou mudança de API (enquanto o
pacote estiver em `0.x`). Confira com `make release:status`.

## 3. Conta certa no `gh`

Este PC tem duas contas no `gh`, e só a `J-Yoharu` enxerga este repo (a outra
recebe 404). Não dependa da conta ativa: passe o token da certa em cada
comando que fala com a API:

```bash
export GH_TOKEN=$(gh auth token --user J-Yoharu)
gh api user -q .login    # precisa ser J-Yoharu neste repo
```

Conta errada responde `Could not resolve to a Repository` — parece repo
inexistente ou falta de permissão, e não é.

## 4. Pull Request

```markdown
## Resumo

<1-3 linhas: o que muda e por quê. Closes #N, se houver issue.>

## Mudanças

- <bullet>

## Critérios de aceite

- [ ] Dado <contexto>, quando <ação>, então <resultado>
- [ ] <caso de borda>

## Como testar

```bash
<comandos make>
```

## Notas para o revisor (opcional)

<trade-offs, pontos de atenção>
```

O título do PR segue o mesmo formato do commit (`git-commit`). Sem linha de
atribuição no corpo.

**Critérios de aceite:** em pt-BR, verificáveis ("funciona corretamente" não
serve), cobrindo caminho feliz e ao menos um caso de borda. Em bugfix, incluir o
cenário que reproduz o bug. Mudança visual: link da revisão de UI (`/ui-review`).

**Validação que falhou vai destacada no corpo do PR**, numa seção `⚠️ Validação`
com o comando e a saída. PR verde enganoso é pior que PR vermelho honesto.

## 5. Guardas

- Hooks rodam: nada de `--no-verify`. O `pre-push` roda `make gate:full`.
- `--amend` só em commit ainda não enviado, ou a pedido explícito.
- Force push nunca em `main`; nas outras, `--force-with-lease` e com autorização.
- Autoria vem da config local do git (e-mail noreply do GitHub) — nunca
  sobrescreva com `-c user.name` nem `-c user.email`.
