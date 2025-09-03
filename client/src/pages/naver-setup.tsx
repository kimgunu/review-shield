import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Store, InfoIcon } from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { insertNaverAccountSchema, type InsertNaverAccount } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";

type NaverSetupForm = Omit<InsertNaverAccount, 'userId'>;

export default function NaverSetup() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  // 인증되지 않은 사용자는 로그인 페이지로 리다이렉트
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: '로그인 필요',
        description: '네이버 연동을 위해 먼저 로그인해주세요.',
        variant: 'destructive'
      });
      setTimeout(() => {
        window.location.href = '/api/login';
      }, 1500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // 로딩 중이거나 인증되지 않은 경우
  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-900 to-teal-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-green-400 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-green-100">{isLoading ? '로딩 중...' : '로그인 페이지로 이동 중...'}</p>
        </div>
      </div>
    );
  }

  const form = useForm<NaverSetupForm>({
    resolver: zodResolver(insertNaverAccountSchema.omit({ userId: true })),
    defaultValues: {
      naverId: "",
      naverPassword: "",
      businessName: "",
      isActive: true,
    },
  });

  const naverSetupMutation = useMutation({
    mutationFn: async (data: NaverSetupForm) => {
      const response = await apiRequest("POST", "/api/naver-accounts", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "연동 완료",
        description: "네이버 계정이 성공적으로 연동되었습니다.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/naver-accounts"] });
      setLocation('/dashboard');
    },
    onError: (error) => {
      console.error("Naver setup error:", error);
      toast({
        title: "연동 실패",
        description: "네이버 계정 연동에 실패했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: NaverSetupForm) => {
    naverSetupMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-900 to-teal-900">
      <div className="pt-16 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0">
            <CardHeader className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Store className="w-10 h-10 text-white" />
              </div>
              <CardTitle className="text-3xl font-bold text-gray-800">네이버 스마트스토어 연동</CardTitle>
              <p className="text-gray-600 mt-2 text-lg">리뷰 모니터링을 위해 네이버 계정을 연동해주세요</p>
            </CardHeader>
            <CardContent>
              <Alert className="mb-6 bg-green-50 border-green-200">
                <InfoIcon className="w-4 h-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  <p className="font-medium mb-1">보안 정보</p>
                  <p>계정 정보는 256비트 암호화로 안전하게 보호되며, 오직 리뷰 관리 목적으로만 사용됩니다.</p>
                </AlertDescription>
              </Alert>

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <Label htmlFor="naverId" className="block text-sm font-medium text-gray-700 mb-2">
                    네이버 아이디
                  </Label>
                  <Input
                    id="naverId"
                    {...form.register("naverId")}
                    placeholder="네이버 아이디를 입력하세요"
                    className="w-full"
                    data-testid="input-naver-id"
                  />
                  {form.formState.errors.naverId && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.naverId.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="naverPassword" className="block text-sm font-medium text-gray-700 mb-2">
                    네이버 비밀번호
                  </Label>
                  <Input
                    id="naverPassword"
                    type="password"
                    {...form.register("naverPassword")}
                    placeholder="네이버 비밀번호를 입력하세요"
                    className="w-full"
                    data-testid="input-naver-password"
                  />
                  {form.formState.errors.naverPassword && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.naverPassword.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="businessName" className="block text-sm font-medium text-gray-700 mb-2">
                    모니터링할 업장명
                  </Label>
                  <Input
                    id="businessName"
                    {...form.register("businessName")}
                    placeholder="네이버 플레이스 업장명을 입력하세요"
                    className="w-full"
                    data-testid="input-business-name"
                  />
                  {form.formState.errors.businessName && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.businessName.message}</p>
                  )}
                </div>

                <Button 
                  type="submit" 
                  disabled={naverSetupMutation.isPending}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-200"
                  data-testid="button-complete-connection"
                >
                  {naverSetupMutation.isPending ? "연동 중..." : "연동 완료"}
                </Button>

                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setLocation('/dashboard')}
                  className="w-full border-green-300 text-green-700 hover:bg-green-50"
                  data-testid="button-skip-connection"
                >
                  나중에 하기
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
