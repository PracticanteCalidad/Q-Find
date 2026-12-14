import type { Metadata } from "next";
import { PageContainer } from "@/components/templates/PageContainer";
import { ComingSoonView } from "@/components/templates/ComingSoonView";

export const metadata: Metadata = { title: "Usuarios" };

export default function UsuariosPage() {
  return (
    <PageContainer>
      <ComingSoonView
        title="Usuarios"
        description="Gestión de usuarios activos y sus permisos de acceso."
      />
    </PageContainer>
  );
}
