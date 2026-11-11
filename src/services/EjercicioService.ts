import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/apiFetch";
import { buildQuery } from "@/lib/queryString";
import type { EjercicioRequestDTO, EjercicioRowDTO } from "@/types/Ejercicio";
import type { PagedResultDto } from "@/types/Pagination";

const BASE = '/api/ejercicios';

export interface EjercicioFiltros {
  page: number
  pageSize: number
  q?: string
  grupoMuscular?: string | null
  equipamiento?: string | null
  activo?: boolean | null
}

export const EjercicioService = {
  GetPage:  (filtros: EjercicioFiltros) => apiGet<PagedResultDto<EjercicioRowDTO>>(`${BASE}${buildQuery({ ...filtros })}`),
  GetById:  (id: number) => apiGet<EjercicioRowDTO>(`${BASE}/${id}`),
  Create:   (ejercicio: EjercicioRequestDTO) => apiPost<EjercicioRowDTO>(BASE, ejercicio),
  Update:   (id: number, ejercicio: EjercicioRequestDTO) => apiPut<EjercicioRowDTO>(`${BASE}/${id}`, ejercicio),
  Delete:   (id: number) => apiDelete<void>(`${BASE}/${id}`),
}
