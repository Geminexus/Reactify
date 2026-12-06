import { CodeBlock, type CodeTheme } from "@geminexus/reactify";

// Os loaders ficam numa constante de módulo: o realce se chaveia por eles.
const softTheme: CodeTheme = {
  light: () => import("shiki/themes/github-light-default.mjs"),
  dark: () => import("shiki/themes/github-dark-dimmed.mjs"),
};

const delivery = `{
  "entrega": "ENT-4471",
  "pedido": "2026-0457",
  "janela": { "inicio": "08:00", "fim": "11:00" },
  "volumes": 42,
  "conferida": true
}`;

export default function CodeThemes() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] gap-4">
      <CodeBlock code={delivery} language="json" title="defaultCodeTheme" />
      <CodeBlock code={delivery} language="json" title="softTheme" theme={softTheme} />
    </div>
  );
}
