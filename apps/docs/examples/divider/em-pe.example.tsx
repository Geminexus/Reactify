import { Divider } from "@geminexus/reactify";

export default function VerticalDivider() {
  return (
    <div className="flex flex-wrap items-center text-ui">
      <span>
        <span className="font-medium tabular-nums">128</span> pedidos
      </span>
      {/* Em pé, o fio estica até a altura da linha; `spacing` vira espaço dos lados. */}
      <Divider orientation="vertical" spacing="md" />
      <span>
        <span className="font-medium tabular-nums">12</span> em separação
      </span>
      <Divider orientation="vertical" spacing="md" />
      <span>
        <span className="font-medium tabular-nums">3</span> atrasados
      </span>
    </div>
  );
}
