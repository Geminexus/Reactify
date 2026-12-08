#!/usr/bin/env bash
# Decide quanto do gate o `pre-push` precisa rodar para um commit, a partir do
# selo do último `make gate:full` verde (`.cache/gate-ok`, a árvore do commit
# em que ele passou com a árvore de trabalho limpa).
#
#   scripts/gate-mode.sh <sha>   → imprime `skip`, `light` ou `full`
#
# - `skip`: a árvore do commit é a mesma do selo; o gate já passou nela.
# - `light`: desde o selo só mudaram arquivos `*.md` de texto (guias, specs,
#   changeset, README), menos o `packages/reactify/AGENTS.md`, que tem a parte
#   gerada conferida pelo `test:docs`. Basta o `make gate:light` (termos,
#   segredos, changeset e referências dos guias).
# - `full`: qualquer outro caso (sem selo, commit desconhecido, código mudado).
#
# `GATE_STAMP` troca o caminho do selo (os testes usam).
set -euo pipefail

sha="${1:?uso: gate-mode.sh <sha>}"
stamp="${GATE_STAMP:-.cache/gate-ok}"

if [ ! -s "$stamp" ]; then
  echo full
  exit 0
fi
stamped=$(tr -d '[:space:]' <"$stamp")

if ! tree=$(git rev-parse --verify --quiet "${sha}^{tree}"); then
  echo full
  exit 0
fi
if [ "$tree" = "$stamped" ]; then
  echo skip
  exit 0
fi
if ! changed=$(git diff --name-only "$stamped" "$tree" 2>/dev/null); then
  echo full
  exit 0
fi

while IFS= read -r path; do
  [ -z "$path" ] && continue
  case "$path" in
    packages/reactify/AGENTS.md) echo full; exit 0 ;;
    *.md) ;;
    *) echo full; exit 0 ;;
  esac
done <<<"$changed"
echo light
