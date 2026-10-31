export interface PagedResultDto<T> {
  Items: T[];
  Total: number;
  Page: number;
  PageSize: number;
}
