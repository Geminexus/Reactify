import { Chip, initials, useKit, useOnline } from "@geminexus/reactify";

const customers = ["Maria da Silva", "João Pedro Alves", "Mercado Central", "Érica Ônix"];

export default function NameAndNetwork() {
  const { locale } = useKit();
  // #region online
  const online = useOnline();
  // #endregion
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Chip variant="tonal" color={online ? "success" : "warning"} density="compact">
        {online ? "Com rede" : "Sem rede: as alterações ficam na fila"}
      </Chip>
      <table className="w-full text-body">
        <thead className="text-meta text-muted-foreground">
          <tr>
            <th className="pb-2 text-start font-medium">Cliente</th>
            <th className="pb-2 text-start font-medium">Iniciais</th>
            <th className="pb-2 text-start font-medium">max: 1</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((name) => (
            <tr key={name} className="border-t border-border">
              <td className="py-2">{name}</td>
              {/* #region initials */}
              <td className="py-2">{initials(name, locale)}</td>
              <td className="py-2">{initials(name, locale, { max: 1 })}</td>
              {/* #endregion */}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
