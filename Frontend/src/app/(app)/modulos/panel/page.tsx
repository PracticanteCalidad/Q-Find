import type { Metadata } from "next";
import { PageContainer } from "@/components/templates/PageContainer";
import { ComingSoonView } from "@/components/templates/ComingSoonView";

export const metadata: Metadata = { title: "Panel de Control" };

export default function PanelPage() {
  return (
    <PageContainer>
      <ComingSoonView
        title="Panel de Control"
        description="Vista consolidada del estado general de la plataforma."
      />
    </PageContainer>
  );
}
