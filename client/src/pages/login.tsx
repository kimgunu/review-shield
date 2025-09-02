import { useEffect } from 'react';
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, ArrowLeft } from 'lucide-react';
import { useLocation } from "wouter";
import Navbar from "@/components/navbar";

export default function Login() {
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

  return (
    <div className="min-h-screen bg-secondary">
      <Navbar />
      
      <div className="min-h-screen flex items-center justify-center pt-16 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 gradient-bg rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold">로그인</CardTitle>
            <p className="text-muted-foreground">
              리뷰쉴드 서비스를 이용하려면<br />
              로그인이 필요합니다.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => window.location.href = '/api/login'}
              className="w-full gradient-bg text-white hover:opacity-90"
              size="lg"
              data-testid="button-replit-login"
            >
              Replit으로 로그인
            </Button>
            
            <div className="text-center text-sm text-muted-foreground">
              계정이 없으신가요?{' '}
              <Button
                variant="link"
                className="p-0 h-auto text-primary"
                onClick={() => setLocation('/signup')}
                data-testid="link-signup"
              >
                회원가입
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