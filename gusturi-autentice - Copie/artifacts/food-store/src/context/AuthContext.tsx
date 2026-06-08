import { createContext, useContext, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetMe, getGetMeQueryKey, useLogin, useLogout } from "@workspace/api-client-react";

interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "seller" | "buyer";
  status: "active" | "pending" | "disabled";
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { data: me, isLoading } = useGetMe({ query: { retry: false, queryKey: getGetMeQueryKey() } });
  const loginMutation = useLogin();
  const logoutMutation = useLogout();

  const user = (me as User | undefined) ?? null;

  async function login(email: string, password: string) {
    await loginMutation.mutateAsync({ data: { email, password } });
    await queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
  }

  async function logout() {
    await logoutMutation.mutateAsync();
    queryClient.setQueryData(getGetMeQueryKey(), null);
    await queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
