import { toast, type ActionConfig } from "@geminexus/reactify";
import { CreditCardIcon, LifeBuoyIcon, LogOutIcon, SettingsIcon, UserIcon } from "lucide-react";

export const account = {
  name: "Renata Souza",
  email: "renata@lojaaurora.com.br",
};

// As ações da conta, na forma de toda ação do kit: `href` vira link, a
// destrutiva vai para o fim e `confirm` pergunta antes de sair.
export const accountActions: ActionConfig[] = [
  { id: "profile", label: "Meu perfil", icon: <UserIcon aria-hidden />, href: "#perfil" },
  {
    id: "settings",
    label: "Configurações",
    icon: <SettingsIcon aria-hidden />,
    href: "#configuracoes",
  },
  {
    id: "billing",
    label: "Assinatura",
    icon: <CreditCardIcon aria-hidden />,
    disabled: "Só o dono da conta altera a assinatura.",
    onSelect: () => {},
  },
  { id: "help", label: "Central de ajuda", icon: <LifeBuoyIcon aria-hidden />, href: "#ajuda" },
  {
    id: "sign-out",
    label: "Sair",
    icon: <LogOutIcon aria-hidden />,
    destructive: true,
    confirm: { title: "Sair da conta?", description: "Você volta para a tela de entrar." },
    onSelect: () => {
      toast("Você saiu da conta");
    },
  },
];
