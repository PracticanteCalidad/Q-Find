import type { Metadata } from "next";
import { PageContainer } from "@/components/templates/PageContainer";
import { ShowcaseView } from "@/components/templates/ShowcaseView";

export const metadata: Metadata = { title: "Componentes — Showcase" };

export default function ComponentesShowcasePage() {
  return (
    <PageContainer>
      <ShowcaseView />
    </PageContainer>
  );
}
