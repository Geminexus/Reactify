import type { NavConfig, NavItem } from "@geminexus/reactify/components/shell/nav/nav";
import {
  BlocksIcon,
  BoxIcon,
  ChefHatIcon,
  CompassIcon,
  ImageIcon,
  LayersIcon,
  LayoutGridIcon,
  LightbulbIcon,
  ListChecksIcon,
  MessageSquareIcon,
  PaletteIcon,
  PanelsTopLeftIcon,
  MegaphoneIcon,
  PlugIcon,
  RocketIcon,
  SparklesIcon,
  TableIcon,
  TextCursorInputIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import type { SiteMessages } from "../i18n";
import type { NavGroup, NavSection } from "../lib/nav";

// Um ícone por grupo do menu (a seção ou a categoria), nunca por página.
const groupIcons: Record<NavGroup["id"], ReactNode> = {
  comecar: <RocketIcon aria-hidden />,
  conceitos: <LightbulbIcon aria-hidden />,
  recursos: <SparklesIcon aria-hidden />,
  estilos: <PaletteIcon aria-hidden />,
  componentes: <BoxIcon aria-hidden />,
  primitivos: <BlocksIcon aria-hidden />,
  casca: <PanelsTopLeftIcon aria-hidden />,
  contencao: <LayersIcon aria-hidden />,
  navegacao: <CompassIcon aria-hidden />,
  formulario: <TextCursorInputIcon aria-hidden />,
  dados: <TableIcon aria-hidden />,
  selecao: <ListChecksIcon aria-hidden />,
  feedback: <MessageSquareIcon aria-hidden />,
  imagens: <ImageIcon aria-hidden />,
  apresentacao: <MegaphoneIcon aria-hidden />,
  provedores: <PlugIcon aria-hidden />,
  receitas: <ChefHatIcon aria-hidden />,
};

function groupLabel(id: NavGroup["id"], messages: SiteMessages): string {
  return id in messages.groups
    ? messages.groups[id as keyof SiteMessages["groups"]]
    : messages.sections[id as keyof SiteMessages["sections"]];
}

/**
 * O menu do site na config da `Drawer` do kit: cada grupo (Começar,
 * Conceitos…, as categorias de Componentes, Primitivos) é um grupo de
 * acordeão com ícone, e as páginas são os filhos. Componentes ganha o título
 * da seção acima das categorias.
 */
export function toKitNav(nav: NavSection[], messages: SiteMessages): NavConfig {
  return nav.map((section) => ({
    id: section.id,
    label: section.id === "componentes" ? messages.sections.componentes : undefined,
    items: section.groups.flatMap((group): NavItem[] =>
      // A página de entrada de Componentes ("Todos os componentes") é um item
      // direto, acima das categorias, e não um acordeão de um item só.
      section.id === "componentes" && group.id === section.id
        ? group.links.map((link) => ({
            id: link.slug,
            label: link.title,
            icon: <LayoutGridIcon aria-hidden />,
            href: link.href,
          }))
        : [
            {
              id: group.id,
              label: groupLabel(group.id, messages),
              icon: groupIcons[group.id],
              children: group.links.map((link) => ({
                id: link.slug,
                label: link.title,
                href: link.href,
              })),
            },
          ],
    ),
  }));
}
