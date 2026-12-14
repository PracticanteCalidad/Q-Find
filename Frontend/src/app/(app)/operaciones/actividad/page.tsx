import type { Metadata } from "next";
import { PageContainer } from "@/components/templates/PageContainer";
import { ComingSoonView } from "@/components/templates/ComingSoonView";

export const metadata: Metadata = { title: "Actividad" };

export default function ActividadPage() {
  return (
    <PageContainer>
      <ComingSoonView
        title="Actividad"
        description="Registro de actividad reciente y eventos del sistema."
      />
    </PageContainer>
  );
}
