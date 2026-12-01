import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAssignableUsers, getConnectionStatus, logout } from "@/api";

export const systemKeys = {
  connection: ["system", "connection"],
  users: ["system", "assignable-users"],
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

export function useAssignableUsers(queryOptions = {}) {
  return useQuery({
    queryKey: systemKeys.users,
    queryFn: getAssignableUsers,
    staleTime: 1000 * 60 * 10,
    retry: false,
    ...queryOptions,
  });
}

export function useLogout(mutationOptions = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["projects"] });
      queryClient.removeQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: systemKeys.connection });
    },
    ...mutationOptions,
  });
}
