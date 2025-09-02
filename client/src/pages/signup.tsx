import { useEffect } from 'react';
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, ArrowLeft, CheckCircle } from 'lucide-react';
import { useLocation } from "wouter";
import Navbar from "@/components/navbar";

export default function Signup() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  // 이미 로그인된 경우 대시보드로 이동
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation('/dashboard');
    }
  }, [isAuthenticated, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const features = [
    '실시간 악성 리뷰 모니터링',
    '자동 리뷰 삭제 신고',
    '전문적인 리뷰 답글 작성',
    '네이버 플레이스 연동',
    '24시간 고객 지원'
  ];

  return (
    <div className="min-h-screen bg-secondary">
      <Navbar />
      
      <div className="min-h-screen flex items-center justify-center pt-16 px-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center">
            <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold">회원가입</CardTitle>
            <p className="text-muted-foreground">
              리뷰쉴드와 함께 가게 평판을<br />
              안전하게 보호하세요!
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">제공되는 서비스</h3>
              <div className="space-y-2">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <Button
              onClick={() => window.location.href = '/api/login'}
              className="w-full gradient-bg text-white hover:opacity-90"
              size="lg"
              data-testid="button-replit-signup"
            >
              Replit으로 회원가입
            </Button>
            
            <div className="text-center text-sm text-muted-foreground">
              이미 계정이 있으신가요?{' '}
              <Button
                variant="link"
                className="p-0 h-auto text-primary"
                onClick={() => setLocation('/login')}
                data-testid="link-login"
              >
                로그인
              </Button>
            </div>
            
            <div className="pt-4">
              <Button
                variant="ghost"
                onClick={() => setLocation('/')}
                className="w-full"
                data-testid="button-back-home"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                홈으로 돌아가기
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}