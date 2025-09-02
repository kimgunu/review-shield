import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const { data: user, isLoading, isError, error } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: Infinity, // 캐시된 데이터를 항상 신선하게 유지
    gcTime: Infinity, // 가비지 컬렉션 방지
    queryFn: async () => {
      const response = await fetch('/api/auth/user');
      if (response.status === 401) {
        return null; // 401 오류 시 null 반환
      }
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      return response.json();
    }
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}
