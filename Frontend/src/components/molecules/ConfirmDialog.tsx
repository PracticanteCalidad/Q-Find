"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/atoms/Button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  variant?: "danger" | "default";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            aria-hidden="true"
            className="fixed inset-0 z-[60]"
            style={{ background: "rgba(5,19,38,0.5)", backdropFilter: "blur(4px)" }}
          />
          <div className="fixed inset-0 z-[61] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="confirm-dialog-title"
              aria-describedby="confirm-dialog-desc"
              className="w-full max-w-[400px] rounded-xl border p-6"
              style={{
                background: "var(--kpi-bg)",
                borderColor: "var(--card-border)",
                backdropFilter: "var(--kpi-blur)",
                boxShadow: "0 24px 64px rgba(5,19,38,0.28)",
              }}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                {variant === "danger" && (
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                    style={{ background: "rgba(235,87,87,0.12)", color: "var(--atom-coral-500)" }}
                    aria-hidden="true"
                  >
                    <AlertTriangle size={18} strokeWidth={2} />
                  </div>
                )}
                <button
                  type="button"
                  onClick={onCancel}
                  aria-label="Cancelar"
                  className="ml-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-md border"
                  style={{ borderColor: "var(--ctrl-border)", color: "var(--kpi-label)", background: "transparent" }}
                >
                  <X size={13} strokeWidth={1.75} />
                </button>
              </div>

              <h2
                id="confirm-dialog-title"
                className="mb-1.5 text-[15px] font-semibold"
                style={{ color: "var(--sect-title)" }}
              >
                {title}
              </h2>
              <p
                id="confirm-dialog-desc"
                className="mb-6 text-[12.5px] leading-relaxed"
                style={{ color: "var(--sect-sub)" }}
              >
                {description}
              </p>

              <div className="flex justify-end gap-2.5">
                <Button variant="secondary" onClick={onCancel} disabled={loading}>
                  Cancelar
                </Button>
                <Button
                  variant={variant === "danger" ? "danger" : "primary"}
                  loading={loading}
                  onClick={onConfirm}
                >
                  {confirmLabel}
                </Button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
