#!/usr/bin/env bash
# Extrai packages/ui-kit de um monorepo para um repo próprio, mantendo o histórico.
# Uso: extract-from-monorepo.sh <ref> <destino> --source <caminho-do-monorepo> [--force]
# Roda git-filter-repo num container descartável sobre um clone novo; a origem nunca é alterada.
set -euo pipefail

SOURCE=""
REMOTE="git@github.com:geminexus/Reactify.git"

# Listas de termos proibidos, em base64 (decodificadas só em tempo de execução).
RULES_B64='QHNraWxsLWZvcmdlL3VpLWtpdD09PkBnZW1pbmV4dXMvcmVhY3RpZnkKcmVnZXg6KD9pKXNraWxsWyBfLV0/Zm9yZ2U9PT5vIG1vbm9yZXBvIGRlIG9yaWdlbQpyZWdleDooP2kpdnVldGlmeT09PgpyZWdleDovdmFyL3d3d1xTKj09PgpyZWdleDooP2kpbm9tZSBwcm92aXNcUyo9PT5ub21lCg=='
SCAN_B64='dnVldGlmeQpza2lsbFsgXy1dP2ZvcmdlCi92YXIvd3d3Cm5vbWUgcHJvdmlzCg=='

REF=""; DEST=""; FORCE=0
while [ $# -gt 0 ]; do
  case "$1" in
    --force) FORCE=1 ;;
    --source) SOURCE="$2"; shift ;;
    *) if [ -z "$REF" ]; then REF="$1"; elif [ -z "$DEST" ]; then DEST="$1"; else echo "argumento inesperado: $1" >&2; exit 2; fi ;;
  esac
  shift
done
[ -n "$REF" ] && [ -n "$DEST" ] && [ -n "$SOURCE" ] || { echo "uso: $0 <ref> <destino> --source <caminho> [--force]" >&2; exit 2; }

if [ -e "$DEST" ]; then
  [ "$FORCE" = 1 ] || { echo "destino já existe: $DEST (use --force)" >&2; exit 1; }
  rm -rf "$DEST"
fi

WORK="$(mktemp -d)"
git clone --no-local --single-branch --no-tags --branch "$REF" "$SOURCE" "$WORK/repo"

# Dentro do container: decodifica as regras, filtra o histórico e devolve o dono dos arquivos.
docker run --rm -e HOST_UID="$(id -u)" -e HOST_GID="$(id -g)" \
  -e RULES_B64="$RULES_B64" -e SCAN_B64="$SCAN_B64" \
  -v "$WORK:/work" -w /work/repo python:3.12-slim sh -ec '
    apt-get update -qq && apt-get install -y -qq git >/dev/null
    pip install -q git-filter-repo
    git config --global --add safe.directory "*"
    printf "%s" "$RULES_B64" | base64 -d > /work/rules.txt
    printf "%s" "$SCAN_B64" | base64 -d > /work/scan.txt
    # Passo 1: só o pacote, renomeado, com mensagens e conteúdo limpos.
    git filter-repo --force --path packages/ui-kit/ \
      --path-rename packages/ui-kit/:packages/reactify/ \
      --replace-message /work/rules.txt --replace-text /work/rules.txt
    # Passo 2: remove artefatos que não pertencem ao repo novo.
    git filter-repo --force --invert-paths \
      --path packages/reactify/.impeccable/ \
      --path-glob "*debug-storybook.log" \
      --path-glob "*/storybook-static/*" \
      --path-glob "*/dist/*"
    chown -R "$HOST_UID:$HOST_GID" /work
  '

mkdir -p "$(dirname "$DEST")"
mv "$WORK/repo" "$DEST"
git -C "$DEST" branch -M main
git -C "$DEST" remote add origin "$REMOTE"

echo "commits: $(git -C "$DEST" log --oneline | wc -l)"
echo "fora de packages/reactify: $(git -C "$DEST" ls-files | grep -vc '^packages/reactify/' || true)"
echo "termos nas mensagens: $(git -C "$DEST" log --all --format=%B | grep -Eic -f <(base64 -d <<<"$SCAN_B64") || true)"
echo "termos no histórico de arquivos: $(git -C "$DEST" grep -Ei -f <(base64 -d <<<"$SCAN_B64") $(git -C "$DEST" rev-list --all) | wc -l)"
echo "scratch (pode apagar): $WORK"
