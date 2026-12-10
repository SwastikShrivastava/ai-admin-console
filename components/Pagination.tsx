import Link from "next/link";
import { PAGE_SIZE, pageCount } from "@/lib/pagination";
import { queryString } from "@/lib/query";

export function Pagination({
  page,
  total,
  pathname,
  query,
}: {
  page: number;
  total: number;
  pathname: string;
  query: Record<string, string | undefined>;
}) {
  const pages = pageCount(total);
  const current = Math.min(page, pages - 1) + 1;
  const prev = current > 1 ? String(current - 1) : null;
  const next = current < pages ? String(current + 1) : null;
  const linkClass = "font-medium text-accent hover:underline";
  const disabled = "text-muted/40";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-muted">
      <p>
        {total} {total === 1 ? "record" : "records"} · {PAGE_SIZE} per page
      </p>
      <div className="flex items-center gap-4">
        <span>
          Page {current} of {pages}
        </span>
        {prev ? (
          <Link
            className={linkClass}
            href={`${pathname}${queryString(query, { page: prev === "1" ? null : prev })}`}
          >
            Previous
          </Link>
        ) : (
          <span className={disabled}>Previous</span>
        )}
        {next ? (
          <Link
            className={linkClass}
            href={`${pathname}${queryString(query, { page: next })}`}
          >
            Next
          </Link>
        ) : (
          <span className={disabled}>Next</span>
        )}
      </div>
    </div>
  );
}
