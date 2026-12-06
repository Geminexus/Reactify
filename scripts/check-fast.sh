#!/usr/bin/env bash
# O ciclo rápido de cada edição, num container só: formata o que mudou e roda,
# em paralelo, o lint, os tipos, a checagem do conteúdo do site e os testes do
# que o diff afeta. Roda pelo `make check:fast` (e `make fmt:changed` só
# formata). Não substitui o `make gate:full` do fim do PR.
#
# Uso: scripts/check-fast.sh [fmt]   (REF=HEAD por padrão)
set -uo pipefail

cd "$(dirname "$0")/.." || exit 2
# Padrão: o que ainda não foi commitado (o ciclo de cada edição). REF=origin/main
# cobre a branch inteira.
ref=${REF:-HEAD}

# O que mudou desde a base: commits da branch, a árvore e os arquivos novos.
changed=$(
  {
    git diff --name-only --diff-filter=d "$ref"...HEAD 2>/dev/null
    git diff --name-only --diff-filter=d
    git ls-files --others --exclude-standard
  } | sort -u | grep -E '^(packages/reactify|apps)/.*\.(ts|tsx|js|mjs|json|css|mdx|md)$' || true
)

if [ -n "$changed" ]; then
  # shellcheck disable=SC2086
  printf '%s\n' $changed | xargs node_modules/.bin/prettier --write --log-level warn
  echo "fmt: $(printf '%s\n' "$changed" | wc -l) arquivo(s) formatado(s)"
else
  echo "fmt: nada mudou desde $ref"
fi
[ "${1:-}" = "fmt" ] && exit 0

# Teto de paralelismo dentro do ciclo: sem ele, o vitest abre um worker por
# núcleo (11 numa máquina de 12) e lint e tipos sobem todos os pacotes de uma
# vez; um `check:fast` chegava a ~6,6 GB. Com o teto, o ciclo cabe junto de
# outro na fila do `heavy-slot.sh`. `CHECK_WORKERS=…` para mudar.
workers=${CHECK_WORKERS:-3}

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
filters=(--filter @geminexus/reactify --filter @geminexus/reactify-storybook --filter @geminexus/reactify-playground --filter @geminexus/reactify-docs)
typecheck=(--filter @geminexus/reactify --filter @geminexus/reactify-storybook --filter @geminexus/reactify-docs)

# Cada passo em segundo plano, com a saída no próprio arquivo.
run() {
  local name=$1
  shift
  (
    start=$(date +%s)
    "$@" >"$tmp/$name.log" 2>&1
    echo "$? $(($(date +%s) - start))" >"$tmp/$name.status"
  ) &
}
run lint pnpm --workspace-concurrency=2 "${filters[@]}" run lint
run tipos pnpm --workspace-concurrency=2 "${typecheck[@]}" run typecheck
run site bash -c "node apps/docs/scripts/check-content.mjs && node scripts/check-docs.mjs"
run testes bash -c "pnpm --filter @geminexus/reactify run test:changed $ref --maxWorkers=$workers && pnpm --filter @geminexus/reactify-docs exec vitest run --changed $ref --maxWorkers=$workers"
wait

failed=0
for name in lint tipos site testes; do
  read -r code seconds <"$tmp/$name.status"
  if [ "$code" -eq 0 ]; then
    echo "✓ $name (${seconds}s)"
  else
    failed=1
    echo "✘ $name (${seconds}s)"
    # O fim da saída é onde o erro aparece; o log inteiro raramente ajuda.
    grep -vE '^\s*$' "$tmp/$name.log" | tail -25 | sed 's/^/    /'
  fi
done
exit $failed
