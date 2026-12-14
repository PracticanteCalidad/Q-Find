import type { Metadata } from "next";
import { PageContainer } from "@/components/templates/PageContainer";
import { ComingSoonView } from "@/components/templates/ComingSoonView";

export const metadata: Metadata = { title: "Gestión" };

export default function GestionPage() {
  return (
    <PageContainer>
      <ComingSoonView
        title="Gestión"
        description="Gestión de recursos, procesos y operaciones de la plataforma."
      />
    </PageContainer>
  );
}
