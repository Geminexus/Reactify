import { Card, DescriptionList } from "@geminexus/reactify";
import { MailIcon, MapPinIcon, PhoneIcon, UserIcon } from "lucide-react";

export default function CustomerSheet() {
  return (
    <Card className="w-full" title="Cliente" subtitle="Desde março de 2024">
      {/* #region colunas */}
      <DescriptionList
        layout="stacked"
        columns={{ base: 1, sm: 2, lg: 3 }}
        items={[
          { label: "Nome", value: "Mariana Albuquerque", icon: <UserIcon aria-hidden /> },
          {
            label: "E-mail",
            value: "mariana.albuquerque@exemplo.com",
            icon: <MailIcon aria-hidden />,
          },
          { label: "Telefone", value: "(11) 98765-4321", icon: <PhoneIcon aria-hidden /> },
          {
            label: "Endereço de entrega",
            value:
              "Rua das Laranjeiras, 1.280, apto. 42, Jardim Botânico, São Paulo, SP, 01452-000",
            icon: <MapPinIcon aria-hidden />,
            fullWidth: true,
          },
        ]}
      />
      {/* #endregion */}
    </Card>
  );
}
