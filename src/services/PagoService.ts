import { apiGet, apiPost, apiPut } from "@/lib/apiFetch";
import { buildQuery } from "@/lib/queryString";
import type { PagoAnularDTO, PagoRequestDTO, PagoRowDTO, PagosFiltro, PagoSugerenciaDTO, PagosResumenMesDTO } from "@/types/Pago";
import type { PagedResultDto } from "@/types/Pagination";

const BASE = '/api/pagos';

export const PagoService = {
  GetPage: (filtro: PagosFiltro) => apiGet<PagedResultDto<PagoRowDTO>>(`${BASE}${buildQuery({ ...filtro })}`),
  GetById: (id: number) => apiGet<PagoRowDTO>(`${BASE}/${id}`),
  Create: (pago: PagoRequestDTO) => apiPost<PagoRowDTO>(BASE, pago),
  Update: (id: number, pago: PagoRequestDTO) => apiPut<PagoRowDTO>(`${BASE}/${id}`, pago),
  Anular: (id: number, datos: PagoAnularDTO) => apiPost<PagoRowDTO>(`${BASE}/${id}/anular`, datos),
  GetSugerencia: (params: { alumnoId: number; fechaPago?: string | null; planId?: number | null; pagoId?: number }) =>
    apiGet<PagoSugerenciaDTO>(`${BASE}/sugerencia${buildQuery(params)}`),
  GetResumenMes: () => apiGet<PagosResumenMesDTO>(`${BASE}/resumen`),
}
