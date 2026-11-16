import { apiGet, apiPut } from "@/lib/apiFetch";
import { buildQuery } from "@/lib/queryString";
import type { ErrorLogDTO, ErrorLogsFiltro } from "@/types/ErrorLog";
import type { PagedResultDto } from "@/types/Pagination";

const BASE = '/api/logs';

export const ErrorLogService = {
  GetPage: (filtro: ErrorLogsFiltro) => apiGet<PagedResultDto<ErrorLogDTO>>(`${BASE}${buildQuery({ ...filtro })}`),
  GetById: (id: number) => apiGet<ErrorLogDTO>(`${BASE}/${id}`),
  CambiarEstado: (id: number, resuelto: boolean) => apiPut<ErrorLogDTO>(`${BASE}/${id}`, { resuelto }),
};
