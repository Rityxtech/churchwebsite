"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}: {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [currentPage]);

  const handlePageChange = (page: number) => {
    onPageChange(page);
  };

  const pages: (number | "ellipsis")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("ellipsis");
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    ) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push("ellipsis");
    pages.push(totalPages);
  }

  return (
    <nav
      aria-label="Pagination"
      className="church-card px-4 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm"
    >
      <p className="text-[var(--church-muted)]">
        Showing <span className="font-semibold text-[var(--church-fg)]">{start}–{end}</span> of{" "}
        <span className="font-semibold text-[var(--church-fg)]">{totalItems}</span> posts
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => handlePageChange(currentPage - 1)}
          className="px-2.5 py-1.5 rounded-md border border-[var(--church-border)] font-semibold inline-flex items-center gap-1 disabled:opacity-40 hover:bg-[var(--church-secondary)] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          Prev
        </button>

        {pages.map((p, idx) =>
          p === "ellipsis" ? (
            <span key={`e-${idx}`} className="px-2 text-[var(--church-muted)]">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === currentPage ? "page" : undefined}
              onClick={() => handlePageChange(p)}
              className={`min-w-[32px] h-8 px-2 rounded-md font-semibold transition-colors ${
                p === currentPage
                  ? "bg-[var(--church-primary)] text-[var(--church-primary-fg)]"
                  : "hover:bg-[var(--church-secondary)] text-[var(--church-fg)]"
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => handlePageChange(currentPage + 1)}
          className="px-2.5 py-1.5 rounded-md border border-[var(--church-border)] font-semibold inline-flex items-center gap-1 disabled:opacity-40 hover:bg-[var(--church-secondary)] transition-colors"
        >
          Next
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
