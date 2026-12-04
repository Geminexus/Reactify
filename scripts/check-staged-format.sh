#!/usr/bin/env bash
# Confere a formatação (prettier) do conteúdo STAGED de cada arquivo, sem
# reescrever nada. Lê a lista pela entrada padrão, separada por NUL (nome com
# espaço passa inteiro). Roda em container: `make fmt-check-staged` (o hook de
# pre-commit chama). Sai com 1 se algum arquivo precisar de formatação.
set -uo pipefail

cd "$(dirname "$0")/.." || exit 2

prettier=node_modules/.bin/prettier
unformatted=()
while IFS= read -r -d '' file; do
  # `:<arquivo>` é o blob do índice: o que vai no commit, não a árvore de trabalho.
  if ! git show ":$file" | "$prettier" --check --stdin-filepath "$file" >/dev/null 2>&1; then
    unformatted+=("$file")
  fi
done

if [ "${#unformatted[@]}" -gt 0 ]; then
  echo "pre-commit: arquivos staged fora da formatação. Formate e faça o stage de novo:" >&2
  for file in "${unformatted[@]}"; do
    printf "  make fmt-file FILE=%q && git add -- %q\n" "$file" "$file" >&2
  done
  exit 1
fi
