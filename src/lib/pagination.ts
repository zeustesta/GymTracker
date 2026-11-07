import type { PagedResultDto } from "@/types/Pagination";

const DEFAULT_PAGE_SIZE = 25;
const MAX_PAGE_SIZE = 100;

export interface ParsedPageParams {
  page: number;
  pageSize: number;
  skip: number;
  take: number;
}

/**
 * Paginado opcional: si no viene `page` en la query devuelve `null` y la ruta
 * trae todo (sirve para los combos que reusan el mismo endpoint).
 */
export function parsePageParams(sp: URLSearchParams): ParsedPageParams | null {
  const rawPage = sp.get("page");
  if (rawPage === null) return null;

  const page = Math.max(1, Number.parseInt(rawPage, 10) || 1);
  const rawPageSize = Number.parseInt(sp.get("pageSize") ?? "", 10);
  const pageSize = Math.min(MAX_PAGE_SIZE, rawPageSize > 0 ? rawPageSize : DEFAULT_PAGE_SIZE);

  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}

export function pagedResponse<T>(items: T[], total: number, paging: ParsedPageParams): PagedResultDto<T> {
  return { Items: items, Total: total, Page: paging.page, PageSize: paging.pageSize };
}
