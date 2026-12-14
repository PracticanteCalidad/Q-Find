"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  /** Cell renderer. */
  render: (row: T) => React.ReactNode;
  /** Optional fixed/relative width for the column. */
  width?: string;
  /** Hide below the lg breakpoint (responsive). */
  hideOnMobile?: boolean;
  align?: "left" | "right" | "center";
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  onRowClick?: (row: T) => void;
  caption?: string;
  emptyState?: React.ReactNode;
}

/**
 * Generic, accessible, responsive table.
 * On mobile, columns flagged `hideOnMobile` are dropped to avoid horizontal scroll.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  caption,
  emptyState,
}: DataTableProps<T>) {
  if (rows.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <div
      className="overflow-hidden rounded-xl border"
      style={{
        background: "var(--list-bg)",
        borderColor: "var(--list-border)",
        backdropFilter: "var(--card-blur)",
        WebkitBackdropFilter: "var(--card-blur)",
      }}
    >
      <table className="w-full border-collapse text-left">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr style={{ background: "var(--list-header-bg)" }}>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  "px-5 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.07em]",
                  col.hideOnMobile && "hidden lg:table-cell",
                  col.align === "right" && "text-right",
                  col.align === "center" && "text-center"
                )}
                style={{
                  color: "var(--list-header-text)",
                  width: col.width,
                  borderBottom: "1px solid var(--list-row-divider)",
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                "transition-colors",
                onRowClick && "cursor-pointer"
              )}
              style={{ borderBottom: "1px solid var(--list-row-divider)" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "var(--list-row-hover)")
              }
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    "px-5 py-3 text-[12.5px] align-middle",
                    col.hideOnMobile && "hidden lg:table-cell",
                    col.align === "right" && "text-right",
                    col.align === "center" && "text-center"
                  )}
                  style={{ color: "var(--list-text)" }}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
