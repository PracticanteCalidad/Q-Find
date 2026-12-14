import type { Metadata } from "next";
import { PageContainer } from "@/components/templates/PageContainer";
import { QFindView } from "@/components/templates/QFindView";
export const metadata: Metadata = { title: "Q-Find" };
export default function QFindPage() { return <PageContainer><QFindView /></PageContainer>; }
