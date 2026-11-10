import { apiGet } from "@/lib/apiFetch";
import type { VencimientoRowDTO } from "@/types/Vencimiento";

const BASE = '/api/vencimientos';

export const VencimientoService = {
  GetAll: () => apiGet<VencimientoRowDTO[]>(BASE),
}
