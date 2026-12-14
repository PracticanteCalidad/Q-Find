import {
  Home,
  Component,
  FileText,
  Settings,
  Boxes,
  ShieldCheck,
  LayoutDashboard,
  ClipboardList,
  TrendingUp,
  Users,
  Search,
  type LucideIcon,
} from "lucide-react";

export interface NavLeaf {
  label: string;
  href: string;
  icon: LucideIcon;
  description?: string;
}

export interface NavNode extends NavLeaf {
  children?: NavLeaf[];
}

export interface NavGroup {
  separator?: boolean;
  items: NavNode[];
}

export const NAVIGATION: NavGroup[] = [
  {
    items: [
      {
        label: "Inicio",
        href: "/inicio",
        icon: Home,
        description: "Panel de bienvenida y accesos rápidos",
      },
      {
        label: "Q-Find",
        href: "/q-find",
        icon: Search,
        description: "Consulta de equipos y validaciones",
      },
    ],
  },
  {
    separator: true,
    items: [
      {
        label: "Showcase",
        href: "/showcase",
        icon: Component,
        description: "Catálogo de componentes y formularios",
        children: [
          {
            label: "Componentes",
            href: "/showcase/componentes",
            icon: Component,
            description: "Biblioteca de elementos de UI",
          },
          {
            label: "Formularios",
            href: "/showcase/formularios",
            icon: FileText,
            description: "Formularios con validación",
          },
        ],
      },
    ],
  },
  {
    separator: true,
    items: [
      {
        label: "Configuración",
        href: "/configuracion",
        icon: Settings,
        description: "Configuración",
        children: [
          {
            label: "Accesos",
            href: "/configuracion/accesos",
            icon: ShieldCheck,
            description: "Usuarios, roles y permisos",
          },
        ],
      },
    ],
  },
];

export const ALL_ROUTES: NavLeaf[] = NAVIGATION.flatMap((group) =>
  group.items.flatMap((item) =>
    item.children?.length ? item.children : [item]
  )
);

export function getChildren(parentHref: string): NavLeaf[] {
  for (const group of NAVIGATION) {
    const node = group.items.find((i) => i.href === parentHref);
    if (node?.children?.length) return node.children;
  }
  return [];
}

export function getNode(href: string): NavNode | undefined {
  for (const group of NAVIGATION) {
    const node = group.items.find((i) => i.href === href);
    if (node) return node;
  }
  return undefined;
}
