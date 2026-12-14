"use client";

import { useSidebar } from "@/context/SidebarProvider";
import { Sidebar } from "@/components/organisms/Sidebar";
import { Header } from "@/components/organisms/Header";
import { Footer } from "@/components/organisms/Footer";

/**
 * Authenticated app shell. Master data (gerencias, areas, estados, tipos) is
 * initialized at the root Providers level via MasterDataProvider — not here.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { sidebarWidth, isMobile } = useSidebar();

  return (
    <div className="relative flex min-h-screen" style={{ background: "var(--page-bg)" }}>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{ background: "var(--page-gradient)" }}
      />

      <Sidebar />

      <div
        className="relative z-[1] flex min-h-screen min-w-0 flex-1 flex-col"
        style={{
          marginLeft: isMobile ? 0 : sidebarWidth,
          transition: "margin-left 240ms cubic-bezier(.4,0,.2,1)",
        }}
      >
        <Header />
        <main className="flex flex-1 flex-col" style={{ paddingTop: 60 }}>
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
}
