import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle } from 'lucide-react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/navbar";
import { useAuth } from "@/hooks/useAuth";

export default function PaymentSuccess() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(true);

  // 인증되지 않은 사용자는 로그인 페이지로 리다이렉트
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: '로그인 필요',
        description: '결제 결과를 확인하려면 로그인해주세요.',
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
      <div className="min-h-screen bg-secondary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">{isLoading ? '로딩 중...' : '로그인 페이지로 이동 중...'}</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const paymentKey = urlParams.get('paymentKey');
    const orderId = urlParams.get('orderId');
    const amount = urlParams.get('amount');

    const confirmPayment = async () => {
      if (!paymentKey || !orderId || !amount) {
        toast({
          title: '결제 정보 오류',
          description: '결제 정보가 올바르지 않습니다.',
          variant: 'destructive'
        });
        setLocation('/subscribe');
        return;
      }

      try {
        await apiRequest('POST', '/api/confirm-payment', {
          paymentKey,
          orderId,
          amount: parseInt(amount)
        });

        toast({
          title: '결제 완료',
          description: '구독이 성공적으로 시작되었습니다!',
        });
        setIsProcessing(false);
      } catch (error) {
        console.error('결제 승인 실패:', error);
        toast({
          title: '결제 승인 실패',
          description: '결제 승인에 실패했습니다. 고객센터로 문의해주세요.',
          variant: 'destructive'
        });
        setLocation('/subscribe');
      }
    };

    confirmPayment();
  }, [toast, setLocation]);

  return (
    <div className="min-h-screen bg-secondary">
      <Navbar />
      <div className="pt-16 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="bg-white shadow-xl text-center">
            <CardHeader>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-3xl font-bold text-gray-900">
                {isProcessing ? '결제 처리 중...' : '결제가 완료되었습니다!'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isProcessing ? (
                <div className="py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="text-gray-600">결제를 처리하고 있습니다. 잠시만 기다려주세요.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <p className="text-gray-600 text-lg">
                    리뷰쉴드 서비스에 오신 것을 환영합니다!<br />
                    이제 네이버 계정을 연동하여 서비스를 시작해보세요.
                  </p>
                  <div className="space-y-3">
                    <Button 
                      onClick={() => setLocation('/naver-setup')}
                      className="w-full gradient-bg text-white hover:opacity-90"
                      data-testid="button-setup-naver"
                    >
                      네이버 계정 연동하기
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => setLocation('/dashboard')}
                      className="w-full"
                      data-testid="button-go-dashboard"
                    >
                      대시보드로 이동
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}