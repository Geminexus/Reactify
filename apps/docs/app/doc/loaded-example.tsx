import { use } from "react";

import type { ExampleRef } from "./define";
import { loadExampleRef } from "./docs";

/** O exemplo do doc, carregado pelo `ExampleRef` (já pronto quando o loader o esperou). */
export function LoadedExample({ example }: { example: ExampleRef }) {
  const { default: Demo } = use(loadExampleRef(example));
  return <Demo />;
}
