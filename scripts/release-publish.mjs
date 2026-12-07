// ─────────────────────────────────────────────────────────────
// release-publish.mjs: a publicação local de @geminexus/reactify no npm.
//
// Uso exclusivo do dono. Roda em container, pelo `make`, que cuida do que
// precisa do host (fetch, tag e push):
//
//   make release:publish          (o make pede o NPM_TOKEN sem eco, se faltar)
//
// A primeira publicação (0.1.0) e as seguintes usam o mesmo caminho.
//
// Publicar é IRREVERSÍVEL, então o script recusa tudo o que estiver fora do
// trilho ANTES de qualquer efeito, e pede confirmação antes do publish:
//   1. checagens (NPM_TOKEN, main limpa e igual ao origin/main local, sem
//      arquivo não rastreado em packages/reactify, versão ≠ 0.0.0, credencial
//      válida, tag no origin coerente com o registry);
//   2. publish só do pacote (`pnpm publish`: o prepublishOnly constrói o dist);
//      se a conta pede 2FA, o código é pedido aqui, sem eco, e o publish se repete;
//   3. confere a versão no registry.
//
// Retomada: versão já no npm e tag ausente no origin = só falta a tag; o script
// confirma e sai com 0 (o make cria e envia a tag). Versão no npm e tag no
// origin = nada a fazer (saída 3). Recusa e erro saem com 1; confirmação negada,
// com 2.
//
// O container não tem chave SSH nem fala com o origin: o script só lê o git e
// nunca roda fetch, tag nem push. Isso fica no host, na receita do Makefile.
//
// O token nunca vai para a linha de comando, para o argv do publish nem para o
// log: o `make` o repassa por ambiente, ele é gravado num .npmrc temporário
// (modo 600) apontado por `npm_config_userconfig` e apagado no fim, aconteça o
// que acontecer. O código de 2FA é digitado no terminal (sem eco) na hora do
// publish; `NPM_OTP` no ambiente é só uma alternativa.
//
// Provenance: sai do `publishConfig` só no CI (OIDC). Aqui, sem OIDC, o
// `pnpm_config_provenance=false` vai explícito no publish.
// ─────────────────────────────────────────────────────────────
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { npmViewVersions } from "./release-guard.mjs";

export const PKG_NAME = "@geminexus/reactify";
const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..");

/**
 * O que impede a publicação. `state`: `pkg` (o package.json), `hasToken`,
 * `branch`, `dirty`, `untracked` (arquivos não rastreados em packages/reactify),
 * `ahead`/`behind` (em relação a origin/main), `registry` (versões publicadas,
 * ou `null` se o pacote nunca existiu no npm: primeira publicação),
 * `tagOnOrigin` (a tag da versão já está no origin) e `npmUser` (`null` sem
 * credencial válida).
 */
export function publishProblems(state) {
  const {
    pkg,
    hasToken,
    branch,
    dirty,
    untracked = [],
    ahead,
    behind,
    registry,
    tagOnOrigin,
    npmUser,
  } = state;
  const problems = [];
  if (pkg.private === true) problems.push(`${PKG_NAME} é privado: não vai para o npm.`);
  if (pkg.version === "0.0.0") {
    problems.push(`${PKG_NAME} está em 0.0.0: publicar um pacote vazio não tem volta.`);
  }
  if (!hasToken) {
    problems.push(
      "falta o NPM_TOKEN: rode `make release:publish` e cole o token quando for pedido.",
    );
  }
  if (branch !== "main") problems.push(`rode na main atualizada (branch atual: ${branch}).`);
  if (dirty) problems.push("a árvore tem alterações não commitadas: o tarball sairia delas.");
  if (untracked.length > 0) {
    problems.push(
      `há arquivos não rastreados em packages/reactify (o build os incluiria no tarball): ${untracked.join(", ")}. Commite ou apague.`,
    );
  }
  if (ahead > 0 || behind > 0) {
    problems.push(
      `a main local não bate com origin/main (${ahead} à frente, ${behind} atrás): no host, rode \`git fetch origin main\`, \`git pull\` e \`git push\`.`,
    );
  }
  const published = registry !== null && registry.includes(pkg.version);
  if (tagOnOrigin && !published) {
    problems.push(
      `a tag ${PKG_NAME}@${pkg.version} já existe no origin, mas a versão não está no npm: investigue antes de publicar.`,
    );
  }
  if (hasToken && npmUser === null) {
    problems.push(
      "o NPM_TOKEN foi recusado pelo npm (`npm whoami` falhou): confira se o token é válido e não expirou.",
    );
  }
  return problems;
}

/**
 * O que fazer depois das checagens: `publish` (versão fora do npm), `tag-only`
 * (já publicada, tag ausente no origin: retomada) ou `nothing` (publicada e
 * marcada).
 */
export function releasePlan({ pkg, registry, tagOnOrigin }) {
  if (registry === null || !registry.includes(pkg.version)) return "publish";
  return tagOnOrigin ? "nothing" : "tag-only";
}

/**
 * Argumentos do `pnpm` no publish: só o pacote. Nunca recebe token nem código.
 * `ignoreScripts` evita reconstruir o dist numa repetição por causa do 2FA (o
 * código vale ~30 s e o dist da primeira tentativa já está pronto).
 */
export function publishArgs({ ignoreScripts = false } = {}) {
  const args = ["--filter", PKG_NAME, "publish", "--access", "public", "--no-git-checks"];
  if (ignoreScripts) args.push("--ignore-scripts");
  return args;
}

/**
 * Ambiente do publish: provenance desligada (sem OIDC fora do CI), o .npmrc
 * temporário com o token e, se houver, o código de 2FA. Segredo só por ambiente.
 */
export function publishEnv(base, { npmrc, otp }) {
  const env = { ...base, npm_config_userconfig: npmrc, pnpm_config_provenance: "false" };
  delete env.NPM_TOKEN;
  delete env.NPM_OTP;
  if (otp) {
    env.npm_config_otp = otp;
    env.pnpm_config_otp = otp;
  }
  return env;
}

/** Conteúdo do .npmrc temporário com o token. */
export function npmrcFor(token) {
  return `//registry.npmjs.org/:_authToken=${token}\n`;
}

/** Troca cada segredo por `***`. */
export function maskSecrets(text, secrets) {
  return secrets.filter(Boolean).reduce((t, secret) => t.split(secret).join("***"), text);
}

/** Roda `fn(caminhoDoNpmrc)` com o token num .npmrc temporário (modo 600), apagado no fim. */
export async function withTempNpmrc(token, fn) {
  const dir = mkdtempSync(join(tmpdir(), "reactify-npm-"));
  try {
    const npmrc = join(dir, ".npmrc");
    writeFileSync(npmrc, npmrcFor(token), { mode: 0o600 });
    return await fn(npmrc);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * Lê o resultado do `npm view versions --json` (`{ status, stdout, stderr }`):
 * as versões publicadas, `null` se o pacote não existe (E404) ou erro se não
 * houve resposta do registry (falha fechada).
 */
export function registryVersions({ status, stdout = "", stderr = "" }, secrets = []) {
  if (status === 0) return npmViewVersions(stdout);
  if (/E404/.test(`${stdout}${stderr}`)) return null;
  throw new Error(
    maskSecrets(
      `npm view ${PKG_NAME} falhou: sem resposta do registry não dá para seguir:\n${stdout}${stderr}`,
      secrets,
    ),
  );
}

/** A saída do publish diz que a conta pede o código de 2FA (npm: EOTP; pnpm 11: ERR_PNPM_OTP_*). */
export function needsOtp(output) {
  return /EOTP|ERR_PNPM_OTP|one-time pass/i.test(output);
}

/** Mensagem para falha de publish; erro de 2FA diz o que aconteceu com o código. */
export function publishFailureMessage(output, hasOtp) {
  if (needsOtp(output)) {
    return hasOtp
      ? "o npm recusou o código de 2FA: ele vale por ~30 s; rode `make release:publish` de novo e digite outro."
      : "a conta pede 2FA e o código não foi informado.";
  }
  return "o publish falhou: nada foi marcado no git; confira a saída acima antes de repetir.";
}

/**
 * O commit que gravou `version` no package.json do pacote: o mais recente em
 * que o campo vale `version` e o anterior (que mexeu no arquivo) tinha outro
 * valor. `changed` diz se `packages/reactify` mudou depois dele até o HEAD.
 * Devolve `null` se a versão nunca esteve no arquivo. O registry não guarda o
 * `gitHead` (o pnpm grava `null`), então é daqui que a retomada acha o commit.
 */
export function findVersionCommit(version, cwd = REPO) {
  const run = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  const file = "packages/reactify/package.json";
  const versionAt = (hash) => JSON.parse(run("show", `${hash}:${file}`)).version;
  const hashes = run("log", "--format=%H", "--", file).split("\n").filter(Boolean);
  for (let i = 0; i < hashes.length; i++) {
    if (versionAt(hashes[i]) !== version) continue;
    if (i + 1 < hashes.length && versionAt(hashes[i + 1]) === version) continue;
    const hash = hashes[i];
    const changed =
      spawnSync("git", ["diff", "--quiet", hash, "HEAD", "--", "packages/reactify"], { cwd })
        .status !== 0;
    return { hash, subject: run("log", "-1", "--format=%s", hash), changed };
  }
  return null;
}

const MAX_OTP_TRIES = 3;

/**
 * O fluxo, com os efeitos injetados (`deps`) para testar sem rede nem git:
 * `readState()` devolve o estado da checagem; `confirm(texto)`, a resposta;
 * `publish({ otp, ignoreScripts })`, o publish (`{ status, output }`);
 * `askOtp()`, o código digitado; `isLive()`, se a versão já aparece no
 * registry. Devolve o código de saída: 0 (publicado ou só falta a tag), 1
 * (recusa ou falha), 2 (não confirmou), 3 (nada a fazer).
 */
export async function releasePublish({
  readState,
  confirm,
  publish,
  askOtp,
  isLive,
  findVersionCommit: versionCommitOf = () => null,
  recordTagCommit = () => {},
  otp,
  log,
  error,
}) {
  const state = readState();
  const problems = publishProblems(state);
  if (problems.length > 0) {
    error(`publicação de ${PKG_NAME} recusada, nada foi feito:`);
    for (const p of problems) error(`  - ${p}`);
    return 1;
  }
  const spec = `${PKG_NAME}@${state.pkg.version}`;
  const plan = releasePlan(state);
  if (plan === "nothing") {
    log(`${spec} já está no npm e a tag existe no origin: nada a fazer.`);
    return 3;
  }
  // A tag vai para o commit da versão: no publish normal é o HEAD; na retomada,
  // o commit que gravou a versão, e só se o pacote não mudou depois dele.
  let tagCommit = state.head;
  if (plan === "tag-only") {
    const found = versionCommitOf(state.pkg.version);
    if (!found) {
      error(
        `${spec} está no npm, mas nenhum commit gravou essa versão no package.json: marque a tag à mão.`,
      );
      return 1;
    }
    if (found.changed) {
      const tag = `${PKG_NAME}@${state.pkg.version}`;
      error(
        [
          `${spec} está no npm, mas packages/reactify mudou depois do commit da versão (${found.hash.slice(0, 7)} ${found.subject}):`,
          "a tag no HEAD não apontaria para o código publicado. Marque a tag no commit da versão, à mão:",
          `  git tag -a '${tag}' -m '${tag}' ${found.hash} && git push origin 'refs/tags/${tag}'`,
        ].join("\n"),
      );
      return 1;
    }
    tagCommit = found.hash;
  }
  if (state.localTagCommit && state.localTagCommit !== tagCommit) {
    error(
      `a tag local ${spec} aponta para outro commit (${state.localTagCommit.slice(0, 7)}): apague-a ou corrija antes.`,
    );
    return 1;
  }
  if (plan === "tag-only") {
    log(
      `${spec} já está no npm, mas a tag não está no origin: vai só criar e enviar a tag no commit da versão (${tagCommit.slice(0, 7)}).`,
    );
    if (!(await confirm(`Criar e enviar a tag ${spec}?`))) return 2;
    recordTagCommit(tagCommit);
    return 0;
  }

  const first = state.registry === null ? " (primeira publicação)" : "";
  log(`Vai publicar ${spec}${first} no npm como ${state.npmUser}. Isso é IRREVERSÍVEL.`);
  if (!(await confirm(`Publicar ${spec}?`))) {
    log("Nada publicado.");
    return 2;
  }

  let code = otp;
  let result = await publish({ otp: code, ignoreScripts: false });
  for (
    let tries = 1;
    result.status !== 0 && needsOtp(result.output) && tries <= MAX_OTP_TRIES;
    tries++
  ) {
    log(
      code
        ? "Código de 2FA recusado: digite outro (vale ~30 s)."
        : "A conta pede 2FA: digite o código do autenticador (vale ~30 s).",
    );
    code = await askOtp();
    if (!code) break;
    // O dist da primeira tentativa já está pronto: reconstruir gastaria o código.
    result = await publish({ otp: code, ignoreScripts: true });
  }
  if (result.status !== 0) {
    error(publishFailureMessage(result.output, Boolean(code)));
    return 1;
  }
  let live = false;
  try {
    live = await isLive();
  } catch (failure) {
    error(failure.message);
  }
  if (!live) {
    error(
      `${spec} foi publicado, mas ainda não aparece no \`npm view\`: confira e rode \`make release:publish\` de novo para só marcar a tag.`,
    );
    return 1;
  }
  log(`${spec} está no npm.`);
  recordTagCommit(tagCommit);
  return 0;
}

const git = (...args) => execFileSync("git", args, { cwd: REPO, encoding: "utf8" }).trim();

/** O commit para onde a tag local da versão aponta, ou `null` se não existe. */
function localTagCommit(version) {
  const r = spawnSync(
    "git",
    ["rev-parse", "-q", "--verify", `refs/tags/${PKG_NAME}@${version}^{commit}`],
    {
      cwd: REPO,
      encoding: "utf8",
    },
  );
  return r.status === 0 ? r.stdout.trim() : null;
}

/** Pergunta sem eco (o código de 2FA). */
async function askSecret(question) {
  process.stdout.write(question);
  const muted = new Writable({ write: (_chunk, _enc, done) => done() });
  const rl = createInterface({ input: process.stdin, output: muted, terminal: true });
  try {
    return (await rl.question("")).trim();
  } finally {
    rl.close();
    process.stdout.write("\n");
  }
}

async function ask(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

/** Roda o pnpm e repassa a saída (mascarada) em fluxo, guardando-a para a análise. */
function runPublish(args, env, secrets) {
  return new Promise((resolve) => {
    const child = spawn("pnpm", args, { cwd: REPO, env, stdio: ["inherit", "pipe", "pipe"] });
    let output = "";
    const relay = (stream, sink) =>
      stream.on("data", (chunk) => {
        const text = maskSecrets(chunk.toString(), secrets);
        output += text;
        sink.write(text);
      });
    relay(child.stdout, process.stdout);
    relay(child.stderr, process.stderr);
    child.on("close", (status) => resolve({ status: status ?? 1, output }));
  });
}

async function main() {
  const token = process.env.NPM_TOKEN;
  const envOtp = process.env.NPM_OTP;
  const secrets = [token, envOtp];
  try {
    await withTempNpmrc(token ?? "", async (npmrc) => {
      const pkg = JSON.parse(readFileSync(join(REPO, "packages/reactify/package.json"), "utf8"));
      const baseEnv = publishEnv(process.env, { npmrc });
      const viewEnv = (otp) => publishEnv(process.env, { npmrc, otp });
      const publishedVersions = () => {
        const r = spawnSync("npm", ["view", PKG_NAME, "versions", "--json"], {
          encoding: "utf8",
          env: baseEnv,
        });
        return registryVersions(r, secrets);
      };

      process.exitCode = await releasePublish({
        otp: envOtp,
        log: (m) => console.log(m),
        error: (m) => console.error(maskSecrets(m, secrets)),
        readState() {
          // Só leitura: o origin/main é o que o make buscou no host antes.
          const [behind, ahead] = git("rev-list", "--left-right", "--count", "origin/main...HEAD")
            .split(/\s+/)
            .map(Number);
          const untracked = git(
            "status",
            "--porcelain",
            "--untracked-files=all",
            "--",
            "packages/reactify",
          )
            .split("\n")
            .filter((line) => line.startsWith("??"))
            .map((line) => line.slice(3));
          let npmUser = null;
          if (token) {
            const r = spawnSync("npm", ["whoami"], { encoding: "utf8", env: baseEnv });
            npmUser = r.status === 0 ? r.stdout.trim() : null;
          }
          return {
            pkg,
            head: git("rev-parse", "HEAD"),
            localTagCommit: localTagCommit(pkg.version),
            hasToken: Boolean(token),
            branch: git("rev-parse", "--abbrev-ref", "HEAD"),
            dirty: git("status", "--porcelain", "--untracked-files=no") !== "",
            untracked,
            ahead,
            behind,
            // O make confere o origin (o container não fala com ele) e avisa por aqui.
            tagOnOrigin: process.env.REACTIFY_TAG_ON_ORIGIN === "1",
            // Sem token não há o que consultar: a recusa por token já basta.
            registry: token ? publishedVersions() : null,
            npmUser,
          };
        },
        findVersionCommit: (version) => findVersionCommit(version),
        // O make lê este arquivo (em .cache, fora do git) para criar a tag.
        recordTagCommit: (hash) => {
          mkdirSync(join(REPO, ".cache"), { recursive: true });
          writeFileSync(join(REPO, ".cache/release-tag-commit"), `${hash}\n`);
        },
        confirm: async (q) => (await ask(`${q} [s/N] `)).toLowerCase() === "s",
        askOtp: () => askSecret("Código 2FA: "),
        publish: ({ otp, ignoreScripts }) =>
          runPublish(publishArgs({ ignoreScripts }), { ...viewEnv(otp) }, [...secrets, otp]),
        async isLive() {
          // O registry pode demorar alguns segundos para servir a versão nova.
          for (let i = 0; i < 10; i++) {
            if ((publishedVersions() ?? []).includes(pkg.version)) return true;
            await new Promise((r) => setTimeout(r, 3000));
          }
          return false;
        },
      });
    });
  } catch (error) {
    console.error(maskSecrets(error.message, secrets));
    process.exitCode = 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
