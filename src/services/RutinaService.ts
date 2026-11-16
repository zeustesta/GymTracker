import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/apiFetch";
import { buildQuery } from "@/lib/queryString";
import type { PagedResultDto } from "@/types/Pagination";
import type { RutinaDTO, RutinaRequestDTO, RutinaRowDTO, RutinasFiltro } from "@/types/Rutina";

const BASE = '/api/rutinas';

export const RutinaService = {
  GetPage: (filtro: RutinasFiltro) => apiGet<PagedResultDto<RutinaRowDTO>>(`${BASE}${buildQuery({ ...filtro })}`),
  GetById: (id: number) => apiGet<RutinaDTO>(`${BASE}/${id}`),
  Create: (rutina: RutinaRequestDTO) => apiPost<RutinaDTO>(BASE, rutina),
  Update: (id: number, rutina: RutinaRequestDTO) => apiPut<RutinaDTO>(`${BASE}/${id}`, rutina),
  Delete: (id: number) => apiDelete<void>(`${BASE}/${id}`),
};
