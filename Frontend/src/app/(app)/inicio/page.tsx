import type { Metadata } from "next";
import { PageContainer } from "@/components/templates/PageContainer";
import { RouteCard } from "@/components/molecules/RouteCard";
import { ALL_ROUTES } from "@/config/navigation";

export const metadata: Metadata = { title: "Inicio" };

export default function InicioPage() {
  return (
    <PageContainer>
      {/* Hero */}
      <section className="mb-10 flex flex-col items-center gap-5 pt-6 text-center">
        <div
          aria-hidden="true"
          className="flex h-16 w-16 items-center justify-center rounded-2xl"
          style={{ background: "var(--sb-mark-gradient)", boxShadow: "var(--sb-mark-shadow)" }}
        >
          <svg width="34" height="34" viewBox="0 0 17 17" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="5.5" height="5.5" rx="1.4" fill="white" />
            <rect x="9.5" y="2" width="5.5" height="5.5" rx="1.4" fill="white" fillOpacity="0.42" />
            <rect x="2" y="9.5" width="5.5" height="5.5" rx="1.4" fill="white" fillOpacity="0.42" />
            <rect x="9.5" y="9.5" width="5.5" height="5.5" rx="1.4" fill="white" />
          </svg>
        </div>

        <div className="max-w-2xl">
          <h1
            className="text-[26px] font-bold sm:text-[30px]"
            style={{ color: "var(--sect-title)", letterSpacing: "-0.03em" }}
          >
            Bienvenido a la plataforma{" "}
            <span style={{ color: "var(--atom-blue-500)" }}>Prebel</span>
          </h1>
          <p
            className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed"
            style={{ color: "var(--sect-sub)" }}
          >
            Template enterprise para el desarrollo de aplicaciones internas de
            PREBEL. Selecciona un módulo para comenzar.
          </p>
        </div>
      </section>

      {/* Routes */}
      <section aria-label="Accesos rápidos">
        <div className="mb-4 flex items-center justify-between">
          <h2
            className="text-[13px] font-bold uppercase tracking-[0.08em]"
            style={{ color: "var(--sect-sub)" }}
          >
            Módulos disponibles
          </h2>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_ROUTES.map((route) => (
            <RouteCard key={route.href} route={route} />
          ))}
        </div>
      </section>
    </PageContainer>
  );
}
