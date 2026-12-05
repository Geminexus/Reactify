import { data, type LoaderFunctionArgs } from "react-router";

import { llmsFile } from "../llms/pages";
import { withoutBase } from "../lib/locale";

// Rota de recurso dos textos para agentes (`llms.txt`, `llms-full.txt`,
// `llms-components.txt` e o `.md` de cada página e de cada API). Sem
// componente: o build a pré-renderiza como arquivo (`react-router.config.ts`).
export async function loader({ request }: LoaderFunctionArgs) {
  // O pré-render também pede os dados (`/llms.txt.data`), com o endereço como veio.
  const requested = new URL(request.url).pathname.replace(/\.data$/, "");
  const pathname = withoutBase(requested, import.meta.env.BASE_URL);
  const file = await llmsFile(pathname);
  if (!file) throw data(null, { status: 404 });
  return new Response(file.text, {
    headers: { "Content-Type": `${file.type}; charset=utf-8` },
  });
}
