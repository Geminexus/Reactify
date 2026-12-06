import { Kbd, KbdGroup } from "@geminexus/reactify/primitives";

const atalhos = [
  { acao: "Buscar pedidos", teclas: ["Ctrl", "K"] },
  { acao: "Salvar a fatura", teclas: ["Ctrl", "S"] },
  { acao: "Nova tarefa", teclas: ["N"] },
];

export default function AtalhosDoTeclado() {
  return (
    <dl className="grid w-full max-w-xs gap-2 text-sm">
      {atalhos.map(({ acao, teclas }) => (
        <div key={acao} className="flex items-center justify-between gap-4">
          <dt>{acao}</dt>
          <dd>
            <KbdGroup>
              {teclas.map((tecla) => (
                <Kbd key={tecla}>{tecla}</Kbd>
              ))}
            </KbdGroup>
          </dd>
        </div>
      ))}
    </dl>
  );
}
