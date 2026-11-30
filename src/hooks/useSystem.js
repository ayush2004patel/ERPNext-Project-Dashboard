import { useQuery } from "@tanstack/react-query";
import { getConnectionStatus } from "@/api";

export const systemKeys = {
  connection: ["system", "connection"],
};

export function useConnectionStatus(queryOptions = {}) {
  return useQuery({
    queryKey: systemKeys.connection,
    queryFn: getConnectionStatus,
    staleTime: 30_000,
    retry: false,
    ...queryOptions,
  });
}
