import { trpc } from "@/lib/trpc";
import { useCallback } from "react";

export function useAdminAuth() {
  const utils = trpc.useUtils();

  const meQuery = trpc.adminAuth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  const loginMutation = trpc.adminAuth.login.useMutation({
    onSuccess: async () => {
      await utils.adminAuth.me.invalidate();
    },
  });

  const logoutMutation = trpc.adminAuth.logout.useMutation({
    onSuccess: () => {
      utils.adminAuth.me.setData(undefined, null);
    },
  });

  const login = useCallback(
    async (email: string, password: string) => {
      return loginMutation.mutateAsync({ email, password });
    },
    [loginMutation],
  );

  const logout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
    } finally {
      utils.adminAuth.me.setData(undefined, null);
      await utils.adminAuth.me.invalidate();
    }
  }, [logoutMutation, utils]);

  return {
    admin: meQuery.data ?? null,
    loading:
      meQuery.isLoading ||
      loginMutation.isPending ||
      logoutMutation.isPending,
    isAuthenticated: Boolean(meQuery.data),
    error:
      meQuery.error ??
      loginMutation.error ??
      logoutMutation.error ??
      null,
    login,
    logout,
    refresh: () => meQuery.refetch(),
  };
}