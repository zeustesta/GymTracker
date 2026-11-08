import { apiGet, apiPost, apiPut } from "@/lib/apiFetch";
import { buildQuery } from "@/lib/queryString";
import type { PagedResultDto } from "@/types/Pagination";
import type { PlanRequestDTO, PlanRowDTO } from "@/types/Plan";

const BASE = '/api/planes';

export const PlanService = {
  GetAll:   () => apiGet<PlanRowDTO[]>(BASE),
  GetPage:  ({page, pageSize, q, activo}: {page: number, pageSize: number, q?: string, activo?: boolean | null}) => apiGet<PagedResultDto<PlanRowDTO>>(`${BASE}${buildQuery({ page, pageSize, q, activo })}`),
  GetById:  (id: number) => apiGet<PlanRowDTO>(`${BASE}/${id}`),
  Create:   (plan: PlanRequestDTO) => apiPost<PlanRowDTO>(BASE, plan),
  Update:   (id: number, plan: PlanRequestDTO) => apiPut<PlanRowDTO>(`${BASE}/${id}`, plan),
}
