import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAssignableUsers, getConnectionStatus, getTimeLogSetup, logout } from "@/api";

export const systemKeys = {
  connection: ["system", "connection"],
  users: ["system", "assignable-users"],
  timeLogSetup: (user) => ["system", "time-log-setup", user],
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

export function useTimeLogSetup(user, queryOptions = {}) {
  return useQuery({ queryKey: systemKeys.timeLogSetup(user), queryFn: () => getTimeLogSetup(user), enabled: Boolean(user && user !== "Guest"), staleTime: 10 * 60_000, retry: false, ...queryOptions });
}
