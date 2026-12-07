#!/usr/bin/env bash
# O ciclo rápido de cada edição, num container só: formata o que mudou e roda,
# em paralelo, o lint, os tipos, a checagem do conteúdo do site e os testes do
# que o diff afeta. Roda pelo `make check:fast` (e `make fmt:changed` só
# formata). Não substitui o `make gate:full` do fim do PR.
#
# Uso: scripts/check-fast.sh [fmt]   (REF=HEAD por padrão)
#
# `PATHS="a b/ …"` (arquivos ou pastas, relativos à raiz) restringe o ciclo ao
# que mudou dentro deles: formata só esses, roda o lint só neles, mostra só os
# erros de tipo deles e roda os testes que dependem deles (`vitest related`).
# É o modo de quem divide a árvore com outro agente: sem `PATHS`, o ciclo
# formata e confere tudo o que mudou, inclusive o trabalho pela metade do outro.
set -uo pipefail

cd "$(dirname "$0")/.." || exit 2
# Padrão: o que ainda não foi commitado (o ciclo de cada edição). REF=origin/main
# cobre a branch inteira.
ref=${REF:-HEAD}

# Os caminhos de quem chama, sem `./` nem barra no fim.
scope=()
for path in ${PATHS:-}; do
  path=${path#./}
  scope+=("${path%/}")
done

# Se o arquivo está dentro de algum dos `PATHS` (o próprio ou numa pasta dele).
in_scope() {
  local file=$1 path
  for path in "${scope[@]}"; do
    [ "$file" = "$path" ] || [ "${file#"$path"/}" != "$file" ] && return 0
  done
  return 1
}

# O que mudou desde a base: commits da branch, a árvore e os arquivos novos.
changed=$(
  {
    git diff --name-only --diff-filter=d "$ref"...HEAD 2>/dev/null
    git diff --name-only --diff-filter=d
    git ls-files --others --exclude-standard
  } | sort -u | grep -E '^(packages/reactify|apps)/.*\.(ts|tsx|js|mjs|json|css|mdx|md)$' || true
)
if [ "${#scope[@]}" -gt 0 ]; then
  changed=$(while IFS= read -r file; do
    [ -n "$file" ] && in_scope "$file" && printf '%s\n' "$file"
  done <<<"$changed")
  echo "PATHS: ${scope[*]}"
fi

if [ -n "$changed" ]; then
  # shellcheck disable=SC2086
  printf '%s\n' $changed | xargs node_modules/.bin/prettier --write --log-level warn
  echo "fmt: $(printf '%s\n' "$changed" | wc -l) arquivo(s) formatado(s)"
else
  echo "fmt: nada mudou desde $ref${PATHS:+ em PATHS}"
fi
[ "${1:-}" = "fmt" ] && exit 0

# Guia do agente (o trecho gerado no `AGENTS.md` do pacote): sai das páginas de
# componente, mas regenerar pede o build do site (~30 s e ~2 GB), caro demais
# para cada edição. Aqui só se avisa, sem reprovar: com um build do site mais
# novo que as páginas mudadas, a comparação é exata (e a correção, barata:
# `make docs:agent-guide FROM=build`); sem ele, o aviso lembra o comando. O
# `make test:docs` (no gate) segue reprovando o guia fora de sincronia.
guide_notice() {
  local pages page built=apps/docs/build/client/guia-do-agente.md fresh=1
  pages=$(grep -E '^apps/docs/content/[^/]+/(componentes|primitivos)/[^/]+\.doc\.tsx?$' <<<"$changed" || true)
  [ -z "$pages" ] && return 0
  if [ -f "$built" ]; then
    while IFS= read -r page; do
      [ "$page" -nt "$built" ] && fresh=0
    done <<<"$pages"
  else
    fresh=0
  fi
  if [ "$fresh" -eq 1 ]; then
    node apps/docs/scripts/sync-agent-guide.mjs --check "$built" >/dev/null 2>&1 && return 0
    echo "⚠ guia do agente desatualizado (pelo build do site, mais novo que as páginas): make docs:agent-guide FROM=build"
    return 0
  fi
  echo "⚠ guia do agente: mudou $(wc -l <<<"$pages") página(s) de componente; se mudou summary, Uso, members ou agent, rode make docs:agent-guide (o make test:docs reprova o guia fora de sincronia)"
}
notice=$(guide_notice)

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
# Os tipos com `PATHS`: o tsc é por projeto (não aceita lista de arquivos sem
# perder o `tsconfig`), então roda inteiro e só os erros dos `PATHS` reprovam.
# O caminho que o tsc imprime é relativo ao projeto (`../../packages/…` na
# bancada); vira relativo à raiz antes de comparar.
typecheck_in_scope() {
  local pkg line file keep=0 mine=0 others=0 projects=(packages/reactify apps/storybook apps/docs)
  # Os três projetos de uma vez, como o `--workspace-concurrency` do modo sem `PATHS`.
  for pkg in "${projects[@]}"; do
    (
      cd "$pkg" && pnpm run --silent typecheck >"$tmp/tsc-${pkg//\//-}.log" 2>&1
      echo $? >"$tmp/tsc-${pkg//\//-}.code"
    ) &
  done
  wait
  for pkg in "${projects[@]}"; do
    while IFS= read -r line; do
      if [[ "$line" =~ ^([^[:space:]][^\(]*)\([0-9]+,[0-9]+\):\ error ]]; then
        file=$(realpath -m --relative-to=. "$pkg/${BASH_REMATCH[1]}")
        if in_scope "$file"; then
          keep=1
          mine=$((mine + 1))
          printf '%s\n' "${line/${BASH_REMATCH[1]}/$file}"
        else
          keep=0
          others=$((others + 1))
        fi
      elif [ "$keep" -eq 1 ] && [[ "$line" =~ ^[[:space:]] ]]; then
        printf '%s\n' "$line"
      else
        keep=0
      fi
    done <"$tmp/tsc-${pkg//\//-}.log"
  done
  # Erro fora dos `PATHS` pode ser trabalho pela metade de outro agente, ou
  # efeito da sua mudança num arquivo que você não listou: fica dito, sem reprovar.
  [ "$others" -gt 0 ] && echo "tipos: $others erro(s) fora de PATHS (não reprovam aqui; o gate cobra)"
  # O `tsc` (ou o typegen antes dele) que cai sem erro ancorado em arquivo
  # (config quebrada, falta de memória) não pode passar como ✓.
  for pkg in "${projects[@]}"; do
    if [ "$(cat "$tmp/tsc-${pkg//\//-}.code")" -ne 0 ] && [ "$mine" -eq 0 ] && [ "$others" -eq 0 ]; then
      echo "tipos: o typecheck de $pkg falhou sem erro em arquivo:"
      grep -vE '^\s*$' "$tmp/tsc-${pkg//\//-}.log" | tail -15
      mine=1
    fi
  done
  [ "$mine" -eq 0 ]
}

# A guarda da cópia do shadcn lê a cópia, os primitivos e o registro por `?raw`,
# que o `vitest related`/`--changed` não liga ao teste: entra à parte quando a
# mudança toca `src/vendor/shadcn/` ou `src/primitives/`.
registry_guard=packages/reactify/src/primitives/registry.test.ts
touches_primitives=0
grep -qE '^packages/reactify/src/(vendor/shadcn|primitives)/' <<<"$changed" && touches_primitives=1

# Os testes que dependem dos arquivos de código dos `PATHS`, no pacote e no site.
tests_in_scope() {
  local sources=()
  # Absolutos: o `vitest related` de cada projeto roda da pasta dele.
  mapfile -t sources < <(grep -E '\.(ts|tsx|js|mjs)$' <<<"$changed" | sed "s|^|$PWD/|")
  [ "$touches_primitives" -eq 1 ] && sources+=("$PWD/$registry_guard")
  if [ "${#sources[@]}" -eq 0 ]; then
    echo "testes: nenhum arquivo de código em PATHS"
    return 0
  fi
  pnpm --filter @geminexus/reactify exec vitest related --run --project unit --passWithNoTests \
    --maxWorkers="$workers" "${sources[@]}" &&
    pnpm --filter @geminexus/reactify-docs exec vitest related --run --passWithNoTests \
      --maxWorkers="$workers" "${sources[@]}"
}

if [ "${#scope[@]}" -gt 0 ]; then
  run lint bash -c 'printf "%s\0" "$@" | bash scripts/lint-files.sh' _ $changed
  run tipos typecheck_in_scope
else
  run lint pnpm --workspace-concurrency=2 "${filters[@]}" run lint
  run tipos pnpm --workspace-concurrency=2 "${typecheck[@]}" run typecheck
fi
run site bash -c "node apps/docs/scripts/check-content.mjs && node scripts/check-docs.mjs"
if [ "${#scope[@]}" -gt 0 ]; then
  run testes tests_in_scope
else
  guard=true
  [ "$touches_primitives" -eq 1 ] &&
    guard="pnpm --filter @geminexus/reactify exec vitest run --project unit ${registry_guard#packages/reactify/}"
  run testes bash -c "pnpm --filter @geminexus/reactify run test:changed $ref --maxWorkers=$workers && pnpm --filter @geminexus/reactify-docs exec vitest run --changed $ref --maxWorkers=$workers && $guard"
fi
wait

failed=0
for name in lint tipos site testes; do
  read -r code seconds <"$tmp/$name.status"
  if [ "$code" -eq 0 ]; then
    echo "✓ $name (${seconds}s)"
    # O aviso do modo `PATHS` (erro fora dos caminhos) aparece mesmo no ✓.
    grep -E '^(tipos|testes): ' "$tmp/$name.log" | sed 's/^/    /' || true
  else
    failed=1
    echo "✘ $name (${seconds}s)"
    # O fim da saída é onde o erro aparece; o log inteiro raramente ajuda.
    grep -vE '^\s*$' "$tmp/$name.log" | tail -25 | sed 's/^/    /'
  fi
done
[ -n "$notice" ] && echo "$notice"
exit $failed
