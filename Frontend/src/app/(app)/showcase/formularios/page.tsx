import type { Metadata } from "next";
import { PageContainer } from "@/components/templates/PageContainer";
import { FormShowcaseView } from "@/components/templates/FormShowcaseView";

export const metadata: Metadata = { title: "Formularios — Showcase" };

export default function FormulariosShowcasePage() {
  return (
    <PageContainer>
      <FormShowcaseView />
    </PageContainer>
  );
}
