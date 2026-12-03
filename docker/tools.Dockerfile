# Imagem única de ferramentas: node + pnpm + Chromium (Playwright).
# O mesmo container roda unit, stories e build.
#
# O usuário não-root vem na imagem, com UID e GID do host (build args): arquivo
# gerado na árvore montada nunca sai root-owned.
FROM mcr.microsoft.com/playwright:v1.62.1-noble

ARG UID=1000
ARG GID=1000
ARG PNPM_VERSION=11.24.0

RUN npm install -g pnpm@${PNPM_VERSION} && npm cache clean --force

# A imagem noble traz `ubuntu` em 1000:1000; realinha ao uid/gid do host. O
# `pwuser`, padrão das imagens do Playwright, é 1001 e não serve.
RUN groupmod -o -g "$GID" ubuntu 2>/dev/null || true; \
    usermod -o -u "$UID" -g "$GID" ubuntu 2>/dev/null || true; \
    chown -R "$UID:$GID" /home/ubuntu

USER $UID:$GID
ENV HOME=/home/ubuntu \
    npm_config_cache=/repo/.cache/npm \
    npm_config_store_dir=/repo/.pnpm-store \
    XDG_CACHE_HOME=/repo/.cache
WORKDIR /repo
