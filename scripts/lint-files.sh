#!/usr/bin/env bash
# ESLint só nos arquivos dados, cada um com o config do pacote dele (o
# `eslint.config.js` do pacote ou do app, rodado de dentro da pasta, como o
# `pnpm run lint` faz). Serve ao hook de pre-commit (os staged) e ao
# `check:fast` com `PATHS`: com vários agentes na mesma árvore, o lint do repo
# inteiro reprovava pelo arquivo pela metade de outro.
#
# Lista separada por NUL na entrada padrão (nome com espaço passa inteiro) ou
# nos argumentos. Fora de `packages/reactify` e `apps/*`, ou com extensão que o
# lint não cobre, o arquivo é ignorado. Sai com o código do ESLint.
#
# Uso: printf '%s\0' a.ts b.tsx | scripts/lint-files.sh
#      scripts/lint-files.sh a.ts b.tsx
set -uo pipefail

cd "$(dirname "$0")/.." || exit 2

files=()
if [ "$#" -gt 0 ]; then
  files=("$@")
else
  while IFS= read -r -d '' file; do files+=("$file"); done
fi

# Pacote → arquivos relativos a ele, um por linha (a string do bash não guarda
# NUL; nome com quebra de linha não existe no repo).
declare -A byPackage=()
for file in "${files[@]}"; do
  [[ "$file" =~ \.(ts|tsx|js|mjs|cjs|jsx)$ ]] || continue
  [ -f "$file" ] || continue
  case "$file" in
    packages/reactify/*) pkg=packages/reactify ;;
    apps/*/*) pkg=$(cut -d/ -f1-2 <<<"$file") ;;
    *) continue ;;
  esac
  [ -f "$pkg/eslint.config.js" ] || continue
  byPackage[$pkg]+="${file#"$pkg"/}"$'\n'
done

if [ "${#byPackage[@]}" -eq 0 ]; then
  echo "lint: nenhum arquivo do pacote ou dos apps para conferir"
  exit 0
fi

failed=0
eslint="$PWD/node_modules/.bin/eslint"
for pkg in "${!byPackage[@]}"; do
  mapfile -t rel < <(printf '%s' "${byPackage[$pkg]}")
  # `--no-warn-ignored`: arquivo que o config do pacote ignora (gerado, build)
  # não vira aviso. O cache é o mesmo do `pnpm run lint`.
  if ! (cd "$pkg" && "$eslint" --cache --cache-location node_modules/.cache/eslint/ \
    --no-warn-ignored -- "${rel[@]}"); then
    failed=1
  fi
  echo "lint: $pkg (${#rel[@]} arquivo(s))"
done
exit $failed
