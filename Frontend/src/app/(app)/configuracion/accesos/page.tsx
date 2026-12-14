import type { Metadata } from "next";
import { AccesosView } from "@/components/templates/AccesosView";

export const metadata: Metadata = {
  title: "Accesos",
  description: "Gestión de usuarios, roles y permisos.",
};

export default function AccesosPage() {
  return <AccesosView />;
}
