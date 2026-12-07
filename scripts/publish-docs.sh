#!/usr/bin/env bash
# Publica o site de docs no GitHub Pages pela branch `gh-pages` (sem CI).
# Roda no host: o build vai para o container (`make docs:publish-build`) e o
# git, que precisa do ~/.ssh, fica aqui. Uso: `make docs:publish`.
#
# `DRY_RUN=1` ensaia na branch atual: pula as recusas, o commit e o push, e
# diz o que faria. O worktree temporário fica dentro da árvore (nunca no /tmp)
# e é removido em qualquer saída.
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

DRY_RUN="${DRY_RUN:-0}"
BRANCH="gh-pages"
WORKTREE=".cache/gh-pages-worktree"
BUILD_DIR="apps/docs/build-pages/client"

# Remove o worktree temporário, aconteça o que acontecer.
cleanup() {
  git worktree remove --force "$WORKTREE" 2>/dev/null || rm -rf "$WORKTREE"
  git worktree prune
}
trap cleanup EXIT

if [ "$DRY_RUN" = "1" ]; then
  echo "ensaio (DRY_RUN=1): sem recusas, sem commit e sem push."
else
  branch=$(git rev-parse --abbrev-ref HEAD)
  [ "$branch" = main ] || { echo "recusado: rode na main (branch atual: $branch)."; exit 1; }
  [ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "recusado: a árvore tem alterações não commitadas."; exit 1; }
  git fetch origin main || { echo "recusado: o git fetch origin main falhou."; exit 1; }
  [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || { echo "recusado: a main local difere de origin/main (rode git pull ou git push)."; exit 1; }
fi

SHA=$(git rev-parse --short HEAD)

# Build em container, na base e na origem do Pages (os valores do release.yml).
make docs:publish-build

# Confere o essencial na raiz do build antes de mexer na branch.
for f in index.html 404.html llms.txt pagefind/pagefind.js; do
  [ -e "$BUILD_DIR/$f" ] || { echo "erro: $BUILD_DIR/$f não existe; o build não saiu como o Pages espera."; exit 1; }
done

# Prepara o worktree. Branch existente (local ou no origin) é a base; na
# primeira vez, nasce uma branch órfã (só vira branch no commit).
rm -rf "$WORKTREE"
git worktree prune
if [ "$DRY_RUN" != "1" ] && git ls-remote --exit-code --heads origin "$BRANCH" >/dev/null 2>&1; then
  git fetch origin "$BRANCH"
  git worktree add -B "$BRANCH" "$WORKTREE" "origin/$BRANCH"
elif git show-ref --verify --quiet "refs/heads/$BRANCH"; then
  git worktree add --detach "$WORKTREE" "$BRANCH"
  [ "$DRY_RUN" = "1" ] || git -C "$WORKTREE" checkout "$BRANCH"
else
  echo "a branch $BRANCH não existe: criando órfã."
  git worktree add --detach "$WORKTREE"
  git -C "$WORKTREE" checkout --orphan "$BRANCH"
  git -C "$WORKTREE" rm -rf --quiet . 2>/dev/null || true
fi

# Troca todo o conteúdo pelo build novo (o que saiu do site some da branch).
find "$WORKTREE" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -a "$BUILD_DIR"/. "$WORKTREE"/
# Sem Jekyll: o Pages serviria sem as pastas iniciadas por `_`.
touch "$WORKTREE/.nojekyll"

git -C "$WORKTREE" add -A
if [ "$DRY_RUN" = "1" ]; then
  echo "ensaio: faria o commit \"chore(docs) site em $SHA\" na $BRANCH com $(git -C "$WORKTREE" status --porcelain | wc -l) arquivo(s) e o push para origin/$BRANCH."
  exit 0
fi

if git -C "$WORKTREE" diff --cached --quiet && git -C "$WORKTREE" rev-parse --verify -q HEAD >/dev/null; then
  echo "nada a publicar: o site da $BRANCH já está igual ao build."
  exit 0
fi

git -C "$WORKTREE" commit --quiet -m "chore(docs) site em $SHA"
# O pre-push deixa passar sem o gate só o push que leva apenas a $BRANCH.
git -C "$WORKTREE" push -u origin "$BRANCH"
echo "publicado: https://geminexus.github.io/Reactify/ (commit $(git -C "$WORKTREE" rev-parse --short HEAD) na $BRANCH)."
