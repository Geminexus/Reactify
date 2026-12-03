// Só o que o código do kit lê de `process` no build dos tipos, sem trazer o
// `@types/node` para o pacote: o bundler do consumidor substitui
// `process.env.NODE_ENV`. No typecheck de desenvolvimento quem declara é o
// `@types/node`, por isso este arquivo entra só no `tsconfig.build.json`.
declare const process: { env: { NODE_ENV?: string } };
