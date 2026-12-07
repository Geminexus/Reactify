---
name: release
description: Playbook de release do Reactify — changeset em todo PR que muda o pacote, pergunta ao dono se quer lançar no fim de uma entrega e mescla o PR "Version Packages". Use em "release", "lançar versão", "publicar", "fim de entrega", ao escrever changeset ou ao conferir uma publicação.
---

# Release

A release é pelo GitHub Actions (`.github/workflows/release.yml`): o bot mantém o
PR "Version Packages" e mesclá-lo publica no npm, cria a tag e a GitHub Release
e atualiza o site. Detalhes em `docs/agents/release.md`.

## 1. Em todo PR que muda o pacote: o changeset

Escreva `.changeset/<nome-em-kebab-case>.md` (o `make release:changeset` é
interativo e não serve ao agente):

```markdown
---
"@geminexus/reactify": patch
---

Uma linha em pt-BR, que vai para o CHANGELOG.
```

- `patch`: correção sem mudança de API.
- `minor`: recurso novo ou mudança de API compatível.
- `major`: quebra. Enquanto a versão for 0.x, quebra vai como `minor`, com
  "quebra" na linha.

O `make gate:changeset` (no `gate:full`) reprova a branch sem ele.

## 2. Fim de uma entrega, ou o dono pediu: perguntar

Pergunte se o dono quer lançar. Mostre o PR aberto, com a versão e o CHANGELOG:

```bash
export GH_TOKEN=$(gh auth token --user J-Yoharu)
gh pr list --head changeset-release/main
gh pr view <número> --json title,body
```

## 3. Com o sim do dono

O PR do bot se chama `chore(release) versão do pacote` (branch
`changeset-release/main`). **Antes** de mesclar, confira que ele está
atualizado, senão o merge cai no modo `version`, nada vai ao npm e o run fica
verde mesmo assim:

```bash
gh pr view <número> --json commits -q '.commits[-1].committedDate'
git log origin/main --format='%cI %s' -- .changeset | head -3   # merge mais recente com changeset
gh run list --workflow release.yml --branch main --limit 3
```

- O último commit do PR tem de ser posterior ao último merge na `main` que
  trouxe changeset.
- Não pode haver run do `Release` em andamento. Se qualquer das duas falhar,
  espere o bot e confira de novo.

Com tudo em dia, mescle e confira que **publicou**:

```bash
gh pr merge <número> --rebase
id=$(gh run list --workflow release.yml --branch main --limit 1 --json databaseId -q '.[0].databaseId')
gh run watch "$id"
gh run view "$id" --log | grep 'release-mode:'   # tem de ser `publish`, não `version`
npm view @geminexus/reactify version              # tem de ser a versão do PR
```

Run verde não basta: `release-mode: version` depois do merge quer dizer que
nada foi publicado e que o PR novo do bot precisa ser mesclado de novo. Confira
também a GitHub Release (`gh release list`) e o site
(https://geminexus.github.io/Reactify/); o job `site` vem depois do `release`.

## 4. Se o Actions falhar

Plano B local, na `main` limpa e igual ao `origin/main`: `make release:publish`
(com o token do dono, no terminal) e `make docs:publish`. O site avulso também
sai pelo `workflow_dispatch` do `Release` com `site_only`.

## 5. Nunca

Nunca publique, nem mescle o PR "Version Packages", sem o sim do dono.
