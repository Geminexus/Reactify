import type { ReactNode } from "react";
import { AutocompleteField, ListItem, type FieldOption } from "@geminexus/reactify";
import {
  CheckIcon,
  GlobeIcon,
  PackageIcon,
  PhoneIcon,
  ShoppingBagIcon,
  StoreIcon,
} from "lucide-react";

const channels: FieldOption[] = [
  { value: "online-store", label: "Loja virtual", description: "Pedidos pelo site" },
  { value: "marketplace", label: "Marketplace", description: "Mercado Livre e Amazon" },
  { value: "physical-store", label: "Loja física", description: "Balcão da Rua das Palmeiras" },
  { value: "wholesale", label: "Atacado", description: "Pedido mínimo de 20 caixas" },
  { value: "phone-sales", label: "Televendas", description: "(31) 3222-4800" },
];

const icons: Record<string, ReactNode> = {
  "online-store": <GlobeIcon aria-hidden />,
  marketplace: <ShoppingBagIcon aria-hidden />,
  "physical-store": <StoreIcon aria-hidden />,
  wholesale: <PackageIcon aria-hidden />,
  "phone-sales": <PhoneIcon aria-hidden />,
};

// `renderItem` só desenha: o papel de opção e o teclado continuam do campo.
export default function SalesChannels() {
  return (
    <AutocompleteField
      className="w-full max-w-sm"
      label="Canais de venda do produto"
      multiple
      options={channels}
      defaultValue={["online-store", "physical-store"]}
      renderItem={(option, { selected }) => (
        <ListItem
          density="compact"
          icon={icons[option.value]}
          title={option.label}
          description={option.description}
          meta={selected ? <CheckIcon className="size-4" aria-hidden /> : undefined}
          selected={selected}
        />
      )}
    />
  );
}
