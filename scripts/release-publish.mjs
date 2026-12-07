// ─────────────────────────────────────────────────────────────
// release-publish.mjs: a publicação local de @geminexus/reactify no npm.
//
// Uso exclusivo do dono. Roda em container, pelo `make`, que cuida do que
// precisa do host (fetch, tag e push):
//
//   NPM_TOKEN=<token> [NPM_OTP=<código>] make release:publish
//
// A primeira publicação (0.1.0) e as seguintes usam o mesmo caminho.
//
// Publicar é IRREVERSÍVEL, então o script recusa tudo o que estiver fora do
// trilho ANTES de qualquer efeito, e pede confirmação antes do publish:
//   1. checagens (NPM_TOKEN, main limpa e igual ao origin/main local, versão
//      ≠ 0.0.0, versão ainda fora do npm, credencial válida);
//   2. publish só do pacote (`pnpm publish`: o prepublishOnly constrói o dist);
//   3. confere a versão no registry.
//
// O container não tem chave SSH nem fala com o origin: o script só lê o git e
// nunca roda fetch, tag nem push. Isso fica no host, na receita do Makefile.
//
// O token nunca vai para a linha de comando, para o argv do publish nem para o
// log: o `make` o repassa por ambiente, ele é gravado num .npmrc temporário
// (modo 600) apontado por `npm_config_userconfig` e apagado no fim, aconteça o
// que acontecer. O código de 2FA (NPM_OTP) também só viaja por ambiente.
//
// Provenance: sai do `publishConfig` só no CI (OIDC). Aqui, sem OIDC, o
// `pnpm_config_provenance=false` vai explícito no publish.
// ─────────────────────────────────────────────────────────────
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const PKG_NAME = "@geminexus/reactify";
const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..");

/**
 * O que impede a publicação. `state`: `pkg` (o package.json), `hasToken`,
 * `branch`, `dirty`, `ahead`/`behind` (em relação a origin/main), `registry`
 * (versões publicadas, ou `null` se o pacote nunca existiu no npm: primeira
 * publicação) e `npmUser` (`null` sem credencial válida).
 */
export function publishProblems(state) {
  const { pkg, hasToken, branch, dirty, ahead, behind, registry, npmUser } = state;
  const problems = [];
  if (pkg.private === true) problems.push(`${PKG_NAME} é privado: não vai para o npm.`);
  if (pkg.version === "0.0.0") {
    problems.push(`${PKG_NAME} está em 0.0.0: publicar um pacote vazio não tem volta.`);
  }
  if (!hasToken) {
    problems.push("falta o NPM_TOKEN: rode `NPM_TOKEN=<token> make release:publish`.");
  }
  if (branch !== "main") problems.push(`rode na main atualizada (branch atual: ${branch}).`);
  if (dirty) problems.push("a árvore tem alterações não commitadas: o tarball sairia delas.");
  if (ahead > 0 || behind > 0) {
    problems.push(
      `a main local não bate com origin/main (${ahead} à frente, ${behind} atrás): no host, rode \`git fetch origin main\`, \`git pull\` e \`git push\`.`,
    );
  }
  if (registry !== null && registry.includes(pkg.version)) {
    problems.push(
      `${PKG_NAME}@${pkg.version} já está publicado no npm: rode \`make release:version\` para a próxima.`,
    );
  }
  if (hasToken && npmUser === null) {
    problems.push(
      "o NPM_TOKEN foi recusado pelo npm (`npm whoami` falhou): confira se o token é válido e não expirou.",
    );
  }
  return problems;
}

/** Argumentos do `pnpm` no publish: só o pacote. Nunca recebe token nem código. */
export function publishArgs() {
  return ["--filter", PKG_NAME, "publish", "--access", "public", "--no-git-checks"];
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

/** Mensagem para falha de publish: 2FA sem código diz como passar o NPM_OTP. */
export function publishFailureMessage(output, hasOtp) {
  if (/EOTP|one-time pass/i.test(output)) {
    return hasOtp
      ? "o npm recusou o código de 2FA (NPM_OTP): ele vale por ~30 s; gere outro e rode de novo."
      : "a conta pede 2FA e falta o NPM_OTP: rode `NPM_TOKEN=<token> NPM_OTP=<código do autenticador> make release:publish`.";
  }
  return "o publish falhou: nada foi marcado no git; confira a saída acima antes de repetir.";
}

/**
 * O fluxo, com os efeitos injetados (`deps`) para testar sem rede nem git:
 * `readState()` devolve o estado da checagem, `confirm(texto)` a resposta,
 * `publish()` roda o publish e devolve `{ status, output }`, `isLive()` diz se
 * a versão já aparece no registry. Devolve o código de saída.
 */
export async function releasePublish({ readState, confirm, publish, isLive, hasOtp, log, error }) {
  const state = readState();
  const problems = publishProblems(state);
  if (problems.length > 0) {
    error(`publicação de ${PKG_NAME} recusada, nada foi feito:`);
    for (const p of problems) error(`  - ${p}`);
    return 1;
  }
  const spec = `${PKG_NAME}@${state.pkg.version}`;
  const first = state.registry === null ? " (primeira publicação)" : "";
  log(`Vai publicar ${spec}${first} no npm como ${state.npmUser}. Isso é IRREVERSÍVEL.`);
  if (!(await confirm(`Publicar ${spec}?`))) {
    log("Nada publicado.");
    return 2;
  }
  const { status, output } = publish();
  if (status !== 0) {
    error(publishFailureMessage(output, hasOtp));
    return 1;
  }
  if (!(await isLive())) {
    error(`${spec} ainda não aparece no \`npm view\`: confira antes de marcar a tag.`);
    return 1;
  }
  log(`${spec} está no npm.`);
  return 0;
}

const git = (...args) => execFileSync("git", args, { cwd: REPO, encoding: "utf8" }).trim();

/** Versões publicadas, ou `null` se o pacote não existe (E404). Outro erro aborta. */
function publishedVersions(env) {
  try {
    const out = execFileSync("npm", ["view", PKG_NAME, "versions", "--json"], {
      encoding: "utf8",
      env,
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    if (!out) return [];
    const parsed = JSON.parse(out);
    return (Array.isArray(parsed) ? parsed : [parsed]).flat().map(String);
  } catch (error) {
    const text = `${error.stdout ?? ""}${error.stderr ?? ""}`;
    if (/E404/.test(text)) return null;
    throw new Error(
      `npm view ${PKG_NAME} falhou: sem resposta do registry não dá para seguir:\n${text}`,
    );
  }
}

function npmWhoami(env) {
  const r = spawnSync("npm", ["whoami"], { encoding: "utf8", env });
  return r.status === 0 ? r.stdout.trim() : null;
}

async function main() {
  const token = process.env.NPM_TOKEN;
  const otp = process.env.NPM_OTP;
  let tmp = null;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  // Defesa em profundidade: se algum log repetir o segredo, ele sai mascarado.
  const mask = (text) =>
    [token, otp].filter(Boolean).reduce((t, s) => t.split(s).join("***"), text);

  try {
    let env = { ...process.env };
    if (token) {
      tmp = mkdtempSync(join(tmpdir(), "reactify-npm-"));
      const npmrc = join(tmp, ".npmrc");
      writeFileSync(npmrc, npmrcFor(token), { mode: 0o600 });
      env = publishEnv(process.env, { npmrc, otp });
    }
    const pkg = JSON.parse(readFileSync(join(REPO, "packages/reactify/package.json"), "utf8"));

    const code = await releasePublish({
      hasOtp: Boolean(otp),
      log: (m) => console.log(m),
      error: (m) => console.error(m),
      readState() {
        // Só leitura: o origin/main é o que o dono buscou no host antes.
        const [behind, ahead] = git("rev-list", "--left-right", "--count", "origin/main...HEAD")
          .split(/\s+/)
          .map(Number);
        return {
          pkg,
          hasToken: Boolean(token),
          branch: git("rev-parse", "--abbrev-ref", "HEAD"),
          dirty: git("status", "--porcelain", "--untracked-files=no") !== "",
          ahead,
          behind,
          // Sem token não há o que consultar: a recusa por token já basta.
          registry: token ? publishedVersions(env) : null,
          npmUser: token ? npmWhoami(env) : null,
        };
      },
      confirm: async (q) => (await rl.question(`${q} [s/N] `)).trim().toLowerCase() === "s",
      publish() {
        const r = spawnSync("pnpm", publishArgs(), {
          cwd: REPO,
          env,
          encoding: "utf8",
          stdio: ["inherit", "pipe", "pipe"],
        });
        const output = mask(`${r.stdout ?? ""}${r.stderr ?? ""}`);
        process.stdout.write(output);
        return { status: r.status ?? 1, output };
      },
      async isLive() {
        // O registry pode demorar alguns segundos para servir a versão nova.
        for (let i = 0; i < 10; i++) {
          if ((publishedVersions(env) ?? []).includes(pkg.version)) return true;
          await new Promise((r) => setTimeout(r, 3000));
        }
        return false;
      },
    });
    process.exitCode = code;
  } finally {
    rl.close();
    if (tmp) rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
