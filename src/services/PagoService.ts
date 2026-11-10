import { apiGet } from "@/lib/apiFetch";
import { buildQuery } from "@/lib/queryString";
import type { PagoRowDTO, PagosFiltro, PagosResumenMesDTO } from "@/types/Pago";
import type { PagedResultDto } from "@/types/Pagination";

const BASE = '/api/pagos';

export const PagoService = {
  GetPage: (filtro: PagosFiltro) => apiGet<PagedResultDto<PagoRowDTO>>(`${BASE}${buildQuery({ ...filtro })}`),
  GetResumenMes: () => apiGet<PagosResumenMesDTO>(`${BASE}/resumen`),
}
