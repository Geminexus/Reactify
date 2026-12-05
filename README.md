# Reactify

Kit de UI genérico para React 19: componentes, tema e vitrine, prontos para
qualquer app. O pacote publicado é `@geminexus/reactify`.

- Pacote: [`packages/reactify`](packages/reactify) (instalação, CSS, uso e
  helpers estão no README dele).
- Guia para agentes do app consumidor: `packages/reactify/AGENTS.md`.
- Guia para quem desenvolve o Reactify: [`AGENTS.md`](AGENTS.md).
- Vitrine (Storybook): `make storybook:up`.
- Política de testes: [`docs/testing-policy.md`](docs/testing-policy.md).

O histórico do repositório começa na extração do pacote de um monorepo de
origem; as mensagens antigas ficam como estão.

## Como desenvolver

Todo comando roda em container, pelo `make`: não há node nem pnpm no host.

```sh
make deps:install   # constrói a imagem de ferramentas e instala as dependências
make setup:hooks     # liga os hooks de git (uma vez por clone)
make storybook:up      # vitrine em http://localhost:16106
make gate:full    # o gate completo, antes do push
```

`make help` lista todos os alvos. Todo PR que muda `packages/reactify` leva um
changeset (`make release:changeset`). O `make gate:full` inclui `make code:lint-workflows`.

## Licença

MIT. Veja [`packages/reactify/LICENSE`](packages/reactify/LICENSE).
