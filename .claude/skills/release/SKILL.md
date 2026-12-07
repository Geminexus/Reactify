---
name: release
description: Playbook de release do Reactify — changeset em todo PR que muda o pacote, pergunta ao dono se quer lançar no fim de uma entrega e mescla o PR "Version Packages". Use em "release", "lançar versão", "publicar", "fim de entrega", ao escrever changeset ou ao conferir uma publicação.
allowed-tools: Bash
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

```bash
gh pr merge <número> --rebase
gh run watch
npm view @geminexus/reactify version
```

Confira também a GitHub Release (`gh release list`) e o site
(https://geminexus.github.io/Reactify/). O `gh run watch` pede o id do run do
`Release`; o job `site` vem depois do `release`.

## 4. Se o Actions falhar

Plano B local, na `main` limpa e igual ao `origin/main`: `make release:publish`
(com o token do dono, no terminal) e `make docs:publish`. O site avulso também
sai pelo `workflow_dispatch` do `Release` com `site_only`.

## 5. Nunca

Nunca publique, nem mescle o PR "Version Packages", sem o sim do dono.
