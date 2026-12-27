import { TreeView, type TreeViewItem } from "@geminexus/reactify";
import { FolderIcon, FolderOpenIcon, MapPinIcon } from "lucide-react";

const folder = { icon: <FolderIcon aria-hidden />, expandedIcon: <FolderOpenIcon aria-hidden /> };

const regions: TreeViewItem[] = [
  { id: "sul", label: "Região Sul", hasChildren: true, ...folder },
  { id: "sudeste", label: "Região Sudeste", hasChildren: true, ...folder },
  { id: "norte", label: "Região Norte", hasChildren: true, ...folder },
];

const routes: Record<string, TreeViewItem[]> = {
  sul: [
    { id: "sul-curitiba", label: "Curitiba e região", meta: "14 entregas" },
    { id: "sul-litoral", label: "Litoral do Paraná", meta: "6 entregas" },
  ],
  sudeste: [
    { id: "se-capital", label: "São Paulo, capital", meta: "32 entregas" },
    { id: "se-campinas", label: "Campinas e região", meta: "11 entregas" },
  ],
};

// No app, a chamada à API. Aqui, a resposta chega em 0,9 s, e a Região Norte
// falha na primeira tentativa, para mostrar o erro e o tentar de novo.
let northAttempts = 0;
async function loadRoutes(region: TreeViewItem): Promise<TreeViewItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (region.id === "norte") {
    northAttempts += 1;
    if (northAttempts === 1) throw new Error("Failed to fetch");
    return [{ id: "norte-manaus", label: "Manaus", meta: "3 entregas" }];
  }
  return (routes[region.id] ?? []).map((route) => ({
    ...route,
    icon: <MapPinIcon aria-hidden />,
  }));
}

export default function DeliveryRoutes() {
  return (
    <div className="w-full max-w-sm">
      {/* O nó diz que tem filhos (`hasChildren`) e a árvore os busca na
          primeira vez que ele abre. Sem estado no app. */}
      <TreeView label="Rotas de entrega" items={regions} loadChildren={loadRoutes} />
    </div>
  );
}
