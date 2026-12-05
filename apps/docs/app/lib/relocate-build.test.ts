import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { relocateBuild } from "./relocate-build";

// Monta um `build/client` como o React Router deixa com `basename`: as páginas
// em `<base>/`, os assets e o fallback de SPA (`index.html`) na raiz.
function clientWithBase(base: string): string {
  const client = mkdtempSync(path.join(tmpdir(), "docs-build-"));
  const pages = path.join(client, base);
  mkdirSync(path.join(pages, "comecar", "instalacao"), { recursive: true });
  mkdirSync(path.join(client, "assets"));
  writeFileSync(path.join(client, "assets", "app.js"), "js");
  writeFileSync(path.join(client, "index.html"), "fallback");
  writeFileSync(path.join(pages, "index.html"), "home");
  writeFileSync(path.join(pages, "comecar", "instalacao", "index.html"), "instalacao");
  return client;
}

const read = (client: string, file: string) => readFileSync(path.join(client, file), "utf8");

describe("relocateBuild", () => {
  it("traz as páginas da base para a raiz e guarda o fallback à parte", () => {
    const client = clientWithBase("Reactify");
    relocateBuild(client, "/Reactify/");
    expect(read(client, "index.html")).toBe("home");
    expect(read(client, "comecar/instalacao/index.html")).toBe("instalacao");
    expect(read(client, "__spa-fallback.html")).toBe("fallback");
    expect(read(client, "assets/app.js")).toBe("js");
    expect(existsSync(path.join(client, "Reactify"))).toBe(false);
  });

  it("aceita base com mais de um segmento", () => {
    const client = clientWithBase("docs/v1");
    relocateBuild(client, "/docs/v1/");
    expect(read(client, "comecar/instalacao/index.html")).toBe("instalacao");
    expect(existsSync(path.join(client, "docs"))).toBe(false);
  });

  it("não mexe no build sem base", () => {
    const client = clientWithBase("");
    relocateBuild(client, "/");
    expect(read(client, "index.html")).toBe("home");
    expect(existsSync(path.join(client, "__spa-fallback.html"))).toBe(false);
  });

  it("junta a pasta da base com a de mesmo nome da raiz (o JSON da API e as páginas da API)", () => {
    const client = clientWithBase("Reactify");
    mkdirSync(path.join(client, "api"));
    writeFileSync(path.join(client, "api", "Button.json"), "json");
    mkdirSync(path.join(client, "Reactify", "api", "Button"), { recursive: true });
    writeFileSync(path.join(client, "Reactify", "api", "Button", "index.html"), "api");
    writeFileSync(path.join(client, "Reactify", "api", "Button.md"), "md");
    relocateBuild(client, "/Reactify/");
    expect(read(client, "api/Button.json")).toBe("json");
    expect(read(client, "api/Button/index.html")).toBe("api");
    expect(read(client, "api/Button.md")).toBe("md");
    expect(existsSync(path.join(client, "Reactify"))).toBe(false);
  });

  it("recusa sobrescrever um arquivo da raiz, sem mover nada", () => {
    const client = clientWithBase("Reactify");
    mkdirSync(path.join(client, "Reactify", "assets"));
    writeFileSync(path.join(client, "Reactify", "assets", "app.js"), "outro");
    expect(() => relocateBuild(client, "/Reactify/")).toThrow(/assets\/app\.js/);
    expect(read(client, "Reactify/comecar/instalacao/index.html")).toBe("instalacao");
  });
});
