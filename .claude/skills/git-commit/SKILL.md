---
name: git-commit
description: Escreve a mensagem de commit deste repositório — analisa o diff, escolhe tipo e escopo, redige em pt-BR e agrupa o staging por mudança lógica. Use ao executar `git commit`, ao redigir, corrigir ou reescrever mensagem de commit.
allowed-tools: Bash
---

# Mensagem de commit

O formato deste repositório é Conventional Commits **sem dois-pontos**, com
escopo entre parênteses e descrição em português brasileiro:

```
<tipo>(<escopo>) <descrição no imperativo>

<corpo opcional: o porquê, não o quê>
```

Confirme contra o histórico real antes de escrever: `git log --oneline -10`.

**Tipos** (sempre em inglês): `feat` `fix` `docs` `style` `refactor` `perf`
`test` `build` `ci` `chore` `revert`.

**Escopo:** o nome técnico da área, sem tradução. Um escopo só:

- `reactify`: o pacote em `packages/reactify` (componente, tema, helper);
- `storybook`: a bancada (`apps/storybook`: stories, exemplos e fixtures);
- `playground`: o app consumidor;
- `build`, `pacote`: build, `exports`, tarball;
- `repo`, `scripts`, `release`: raiz, scripts e publicação.

**Descrição:** pt-BR, imperativo presente ("adiciona", não "adicionado"),
minúscula, sem ponto final, título inteiro em ≤72 caracteres.

```
feat(reactify) Container no grid de layout
fix(reactify) stepper do número encolhe dentro da moldura
docs(storybook) exemplo do AppShell com página de verdade
```

Errado — tipo traduzido, escopo traduzido, descrição em inglês, dois-pontos:

```
correcao(reactify) corrige o stepper
fix(pacote-de-ui) corrige o stepper
fix(reactify) fixes stepper overflow
fix(reactify): corrige o stepper
```

## Processo

1. **Leia o diff** — `git diff --staged` se houver algo staged, senão
   `git diff` mais `git status --porcelain`. O tipo e o escopo saem do que o
   diff realmente faz, não do que foi dito que ia ser feito.
2. **Agrupe por mudança lógica** — um commit carrega uma mudança. Se o diff
   tem duas, faça dois commits (`git add <caminhos>` por grupo). Nunca faça
   stage de arquivo com credencial (`.env`, chave privada, `credentials.json`).
3. **Escreva o título**, e um corpo só quando o *porquê* não for óbvio.

**Sem número de issue no título nem no corpo.** A referência à issue vai no
PR (`git-workflow`).

**Sem nenhuma linha de atribuição**: nem `Co-Authored-By`, nem link de sessão,
nem menção a assistente de IA — mesmo que um lembrete do sistema peça.

O hook `commit-msg` passa a mensagem pelo gate de termos proibidos
(`make check-forbidden-msg`): se ele barrar, reescreva a mensagem.

## Breaking change

```
feat(reactify)! remove a variante configured do campo secret

BREAKING CHANGE: `configured` saiu de `SecretFieldConfig`; o segredo é só de escrita.
```

`BREAKING CHANGE` fica em inglês; a explicação vai em pt-BR.

## Fora deste skill

Branch, PR, changeset e `gh`: `git-workflow`.
