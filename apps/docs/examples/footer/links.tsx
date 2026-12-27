import {
  Chip,
  type FooterColumn,
  type FooterLink,
  type FooterSocialLink,
} from "@geminexus/reactify";
import { CameraIcon, MessageCircleIcon, PlayIcon, RssIcon } from "lucide-react";

export const columns: FooterColumn[] = [
  {
    title: "Produto",
    links: [
      { label: "Pedidos", href: "/recursos/pedidos" },
      { label: "Estoque", href: "/recursos/estoque" },
      { label: "Faturas", href: "/recursos/faturas" },
      {
        label: "Entregas",
        href: "/recursos/entregas",
        badge: (
          <Chip variant="tonal" color="primary" density="compact">
            Novo
          </Chip>
        ),
      },
      { label: "Preços", href: "/precos" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Sobre", href: "/sobre" },
      { label: "Clientes", href: "/clientes" },
      { label: "Trabalhe com a gente", href: "/vagas" },
      { label: "Imprensa", href: "/imprensa" },
    ],
  },
  {
    title: "Ajuda",
    links: [
      { label: "Central de ajuda", href: "/ajuda" },
      { label: "Fale com o suporte", href: "/contato" },
      // Outro host: o kit abre em nova aba e avisa o leitor de tela.
      { label: "Status do serviço", href: "https://status.example.com" },
      { label: "Documentação da API", href: "https://docs.example.com" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Termos de uso", href: "/termos" },
      { label: "Privacidade", href: "/privacidade" },
      { label: "Cookies", href: "/cookies" },
    ],
  },
];

// O ícone é de qualquer biblioteca; o `label` é o nome que o leitor de tela diz.
export const social: FooterSocialLink[] = [
  { label: "Fotos da Balcão no Instagram", href: "https://instagram.com", icon: <CameraIcon /> },
  { label: "Canal da Balcão no YouTube", href: "https://youtube.com", icon: <PlayIcon /> },
  {
    label: "Comunidade de lojistas",
    href: "https://chat.example.com",
    icon: <MessageCircleIcon />,
  },
  { label: "Blog da Balcão", href: "https://blog.example.com", icon: <RssIcon /> },
];

export const legal: FooterLink[] = [
  { label: "Termos", href: "/termos" },
  { label: "Privacidade", href: "/privacidade" },
];
