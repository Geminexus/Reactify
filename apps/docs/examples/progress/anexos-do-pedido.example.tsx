import { Card, Progress } from "@geminexus/reactify";

import { uploads } from "./anexos";

export default function OrderAttachments() {
  return (
    <Card title="Anexos do pedido #4821" className="w-full max-w-md">
      <ul className="flex flex-col gap-3">
        {uploads.map((file) => (
          <li key={file.name} className="flex items-center gap-3">
            {/* O lugar já diz o que carrega: o rótulo fica só para o leitor de tela. */}
            <Progress
              type="circular"
              size={40}
              label={`Enviando ${file.name}`}
              value={file.progress}
              hideLabel
              className="shrink-0"
            />
            <span className="min-w-0 text-ui break-all">{file.name}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
