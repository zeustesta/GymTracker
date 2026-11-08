import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/apiFetch";
import { buildQuery } from "@/lib/queryString";
import type { AlumnoRequestDTO, AlumnoRowDTO } from "@/types/Alumno";
import type { PagedResultDto } from "@/types/Pagination";

const BASE = '/api/alumnos';

export const AlumnoService = {
  GetAll:   () => apiGet<AlumnoRowDTO[]>(BASE),
  GetPage:  ({page, pageSize, q, activo, planId}: {page: number, pageSize: number, q?: string, activo?: boolean | null, planId?: string | null}) => apiGet<PagedResultDto<AlumnoRowDTO>>(`${BASE}${buildQuery({ page, pageSize, q, activo, planId })}`),
  GetById:  (id: number) => apiGet<AlumnoRowDTO>(`${BASE}/${id}`),
  Create:   (alumno: AlumnoRequestDTO) => apiPost<AlumnoRowDTO>(BASE, alumno),
  Update:   (id: number, alumno: AlumnoRequestDTO) => apiPut<AlumnoRowDTO>(`${BASE}/${id}`, alumno),
  Delete:   (id: number) => apiDelete<void>(`${BASE}/${id}`)
}