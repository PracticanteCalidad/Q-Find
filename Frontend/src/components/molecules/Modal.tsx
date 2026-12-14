"use client";

import * as React from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASS: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-2xl",
};

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
}: ModalProps) {
  React.useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80]"
            style={{ background: "rgba(5,19,38,0.55)", backdropFilter: "blur(4px)" }}
            onClick={onClose}
            aria-hidden="true"
          />

          <div className="fixed inset-0 z-[81] flex items-center justify-center p-4">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={title ? "modal-title" : undefined}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className={cn("relative w-full rounded-2xl", SIZE_CLASS[size], className)}
              style={{
                background: "var(--card-bg)",
                backdropFilter: "var(--card-blur)",
                WebkitBackdropFilter: "var(--card-blur)",
                border: "1px solid var(--card-border)",
                boxShadow: "0 24px 64px rgba(0,0,0,0.28), var(--card-shadow)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {(title || description) && (
                <div
                  className="flex items-start justify-between gap-4 border-b p-5"
                  style={{ borderColor: "var(--card-border)" }}
                >
                  <div>
                    {title && (
                      <h2
                        id="modal-title"
                        className="text-[15px] font-semibold"
                        style={{ color: "var(--sect-title)" }}
                      >
                        {title}
                      </h2>
                    )}
                    {description && (
                      <p className="mt-1 text-[12.5px]" style={{ color: "var(--sect-sub)" }}>
                        {description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Cerrar diálogo"
                    className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-[var(--sb-item-bg-hover)]"
                    style={{ color: "var(--ctrl-text)" }}
                  >
                    <X size={15} strokeWidth={2} />
                  </button>
                </div>
              )}

              {children && <div className="p-5">{children}</div>}

              {footer && (
                <div
                  className="flex justify-end gap-2 border-t p-4"
                  style={{ borderColor: "var(--card-border)" }}
                >
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
