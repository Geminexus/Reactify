import { CountUp } from "@geminexus/reactify";

export default function Formatos() {
  return (
    <ul className="m-0 flex w-full max-w-sm list-none flex-col gap-3 p-0 text-body">
      <li className="flex justify-between gap-4">
        <span className="text-muted-foreground">integer (padrão)</span>
        <CountUp value={48213} className="font-medium" />
      </li>
      <li className="flex justify-between gap-4">
        <span className="text-muted-foreground">compact</span>
        <CountUp value={48213} format="compact" className="font-medium" />
      </li>
      <li className="flex justify-between gap-4">
        <span className="text-muted-foreground">currency</span>
        <CountUp value={7349.9} format="currency" className="font-medium" />
      </li>
      <li className="flex justify-between gap-4">
        <span className="text-muted-foreground">currency em dólar</span>
        <CountUp value={1290} format="currency" currency="USD" className="font-medium" />
      </li>
      <li className="flex justify-between gap-4">
        {/* O `percent` recebe a fração: 0,875 vira 87,5%. */}
        <span className="text-muted-foreground">percent</span>
        <CountUp value={0.875} format="percent" className="font-medium" />
      </li>
      <li className="flex justify-between gap-4">
        <span className="text-muted-foreground">prefixo e sufixo</span>
        <CountUp value={36} prefix="+" suffix=" novos clientes" className="font-medium" />
      </li>
    </ul>
  );
}
