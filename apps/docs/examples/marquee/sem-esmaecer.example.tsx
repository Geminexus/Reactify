import { Marquee } from "@geminexus/reactify";
import { ShieldCheckIcon, TruckIcon, UndoIcon, WalletIcon } from "lucide-react";

const perks = [
  { icon: <TruckIcon aria-hidden />, text: "Frete grátis acima de R$ 199" },
  { icon: <UndoIcon aria-hidden />, text: "Troca em até 30 dias" },
  { icon: <WalletIcon aria-hidden />, text: "Até 6 vezes sem juros" },
  { icon: <ShieldCheckIcon aria-hidden />, text: "Compra protegida" },
];

export default function NoticeBar() {
  return (
    // A faixa de avisos da loja: de ponta a ponta, sem esmaecer e sem parar.
    <Marquee
      fade={false}
      pauseOnHover={false}
      duration={25}
      gap={4}
      className="rounded-lg bg-primary py-2.5 text-primary-foreground"
    >
      {perks.map((perk) => (
        <span
          key={perk.text}
          className="flex items-center gap-2 text-ui font-medium whitespace-nowrap [&_svg]:size-4"
        >
          {perk.icon}
          {perk.text}
        </span>
      ))}
    </Marquee>
  );
}
