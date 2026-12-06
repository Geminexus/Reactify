import type { ReactNode } from "react";
import { SelectField, SwitchField, TextField, type TabConfig } from "@geminexus/reactify";
import { BellIcon, CreditCardIcon, StoreIcon, TruckIcon } from "lucide-react";

// Cada seção das configurações da loja, com o título e os campos dela.
function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h3 className="text-title">{title}</h3>
      {children}
    </section>
  );
}

export const storeTabs: TabConfig[] = [
  {
    value: "loja",
    label: "Loja",
    icon: <StoreIcon aria-hidden />,
    content: (
      <SettingsSection title="Dados da loja">
        <TextField label="Nome fantasia" defaultValue="Loja Aurora" />
        <TextField label="CNPJ" defaultValue="12.345.678/0001-90" />
      </SettingsSection>
    ),
  },
  {
    value: "entrega",
    label: "Entrega",
    icon: <TruckIcon aria-hidden />,
    content: (
      <SettingsSection title="Entrega">
        <SelectField
          label="Transportadora padrão"
          defaultValue="rota-sul"
          options={[
            { value: "rota-sul", label: "Rota Sul" },
            { value: "expresso-leste", label: "Expresso Leste" },
          ]}
        />
        <SwitchField label="Retirada na loja" defaultValue />
      </SettingsSection>
    ),
  },
  {
    value: "pagamento",
    label: "Pagamento",
    icon: <CreditCardIcon aria-hidden />,
    content: (
      <SettingsSection title="Pagamento">
        <SwitchField label="Aceitar Pix" defaultValue />
        <SwitchField label="Aceitar boleto" />
      </SettingsSection>
    ),
  },
  {
    value: "avisos",
    label: "Avisos",
    icon: <BellIcon aria-hidden />,
    count: 2,
    content: (
      <SettingsSection title="Avisos">
        <SwitchField label="E-mail a cada pedido novo" defaultValue />
        <SwitchField label="Resumo diário de estoque baixo" defaultValue />
      </SettingsSection>
    ),
  },
];
