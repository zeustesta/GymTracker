import { apiGet, apiPost, apiPut } from "@/lib/apiFetch";
import { buildQuery } from "@/lib/queryString";
import type { PagedResultDto } from "@/types/Pagination";
import type { RolUsuario, UsuarioRequestDTO, UsuarioRowDTO } from "@/types/Usuario";

const BASE = '/api/usuarios';

export const UsuarioService = {
  GetPage: ({ page, pageSize, q, rol, activo }: { page: number; pageSize: number; q?: string; rol?: RolUsuario | null; activo?: boolean | null }) =>
    apiGet<PagedResultDto<UsuarioRowDTO>>(`${BASE}${buildQuery({ page, pageSize, q, rol, activo })}`),
  GetById: (id: string) => apiGet<UsuarioRowDTO>(`${BASE}/${id}`),
  Create: (usuario: UsuarioRequestDTO) => apiPost<UsuarioRowDTO>(BASE, usuario),
  Update: (id: string, usuario: UsuarioRequestDTO) => apiPut<UsuarioRowDTO>(`${BASE}/${id}`, usuario),
};
