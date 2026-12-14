import { BrandBar } from "@/components/atoms/BrandBar";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        background: "var(--ft-bg)",
        backdropFilter: "var(--ft-blur)",
        WebkitBackdropFilter: "var(--ft-blur)",
        borderTop: "1px solid var(--ft-border)",
        marginTop: "auto",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 36px",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <span style={{ fontSize: 11, color: "var(--ft-text)" }}>
          Template NextJs v1.0.0 — Enterprise Edition
        </span>
        <span
          style={{
            fontSize: 11,
            color: "var(--ft-text)",
            fontFamily: "'DM Mono', monospace",
            letterSpacing: "0.02em",
          }}
        >
          © {year} Todos los derechos reservados. PREBEL S.A.S. BIC
        </span>
      </div>
      <BrandBar />
    </footer>
  );
}
