import { useEffect, useState, useRef } from 'react';
import { loadTossPayments } from '@tosspayments/payment-sdk';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import Navbar from "@/components/navbar";
import { useAuth } from "@/hooks/useAuth";

const planDetails: Record<string, { name: string; price: string; description: string; amount: number }> = {
  basic: { name: '네이버 리뷰 모니터링', price: '월 0원 (이벤트)', description: '필요 최소한의 평판 보호', amount: 0 },
  standard: { name: '모니터링 + 악성리뷰제거', price: '월 19,800원', description: '악성리뷰 완전 대응', amount: 19800 },
  premium: { name: '올인원 패키지', price: '월 29,800원', description: '완전한 평판 관리 솔루션', amount: 29800 },
  single: { name: '악성리뷰 제거 1건', price: '1회 9,900원', description: '급할 때 한번만', amount: 9900 },
  guide: { name: '권리침해 신고 가이드', price: '220,000원', description: '나 혼자서 악성리뷰 대응', amount: 220000 }
};

const TossPaymentWidget = ({ planType, amount }: { planType: string; amount: number }) => {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const paymentWidgetRef = useRef<any>(null);
  const paymentMethodsWidgetRef = useRef<any>(null);
  
  useEffect(() => {
    const initializePaymentWidget = async () => {
      try {
        const clientKey = import.meta.env.VITE_TOSS_CLIENT_KEY || 'test_gck_docs_Ovk5rk1EwkEbP0W43n07xlzm';
        const tossPayments = await loadTossPayments(clientKey);
        
        paymentWidgetRef.current = tossPayments;
      } catch (error) {
        console.error('토스페이먼츠 초기화 오류:', error);
        toast({
          title: '결제 위젯 로드 실패',
          description: '결제 위젯을 로드하는데 실패했습니다.',
          variant: 'destructive'
        });
      }
    };
    
    if (amount > 0) {
      initializePaymentWidget();
    }
  }, [amount, toast]);

  const handlePayment = async () => {
    // 로그인 상태 확인
    if (!isLoading && !isAuthenticated) {
      toast({
        title: '로그인 필요',
        description: '결제를 진행하려면 먼저 로그인해주세요.',
        variant: 'destructive'
      });
      setTimeout(() => {
        window.location.href = '/api/login';
      }, 1500);
      return;
    }

    if (!paymentWidgetRef.current) {
      toast({
        title: '결제 오류',
        description: '결제 위젯이 초기화되지 않았습니다.',
        variant: 'destructive'
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // 결제 요청 데이터 생성
      const paymentData = await apiRequest('POST', '/api/create-payment', {
        planType,
        amount
      }).then(res => res.json());
      
      // 결제 요청 - 카드 결제
      await paymentWidgetRef.current.requestPayment('카드', {
        amount: amount,
        orderId: paymentData.orderId,
        orderName: planDetails[planType].name,
        customerName: '리뷰쉴드 고객',
        customerEmail: 'customer@example.com',
        successUrl: `${window.location.origin}/payment-success`,
        failUrl: `${window.location.origin}/payment-fail`,
      });
    } catch (error: any) {
      console.error('결제 요청 오류:', error);
      toast({
        title: '결제 실패',
        description: '결제 요청에 실패했습니다. 다시 시도해주세요.',
        variant: 'destructive'
      });
      setIsLoading(false);
    }
  };

  if (amount === 0) {
    // 무료 플랜 처리
    const handleFreePlan = async () => {
      // 로그인 상태 확인
      if (!isLoading && !isAuthenticated) {
        toast({
          title: '로그인 필요',
          description: '무료 구독을 시작하려면 먼저 로그인해주세요.',
          variant: 'destructive'
        });
        setTimeout(() => {
          window.location.href = '/api/login';
        }, 1500);
        return;
      }

      setIsLoading(true);
      try {
        await apiRequest('POST', '/api/create-payment', {
          planType,
          amount: 0
        });
        
        // 무료 플랜 즉시 활성화
        await apiRequest('POST', '/api/confirm-payment', {
          paymentKey: 'free_plan',
          orderId: `order_free_${Date.now()}`,
          amount: 0
        });
        
        toast({
          title: '무료 구독 완료',
          description: '무료 모니터링 서비스가 활성화되었습니다!',
        });
        setLocation('/naver-setup');
      } catch (error) {
        toast({
          title: '무료 구독 실패',
          description: '무료 구독 처리에 실패했습니다.',
          variant: 'destructive'
        });
      }
      setIsLoading(false);
    };
    
    return (
      <div className="space-y-6">
        <div className="text-center p-8 bg-green-50 rounded-lg border border-green-200">
          <h3 className="text-lg font-bold text-green-800 mb-2">이벤트 무료 구독</h3>
          <p className="text-green-600 mb-4">지금 가입하시면 모니터링 서비스를 무료로 이용하실 수 있습니다.</p>
        </div>
        <Button 
          onClick={handleFreePlan}
          disabled={isLoading}
          className="w-full gradient-bg text-white hover:opacity-90"
          data-testid="button-complete-free-plan"
        >
          {isLoading ? '처리 중...' : '무료 구독 시작'}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
        <h4 className="font-bold text-lg text-gray-900 mb-3">결제 수단</h4>
        <div className="space-y-3">
          <div className="flex items-center p-3 border border-gray-300 rounded-lg bg-white">
            <input type="radio" id="card" name="payment" className="mr-3" defaultChecked />
            <label htmlFor="card" className="text-gray-800">신용카드 / 체크카드</label>
          </div>
          <div className="flex items-center p-3 border border-gray-300 rounded-lg bg-white">
            <input type="radio" id="transfer" name="payment" className="mr-3" />
            <label htmlFor="transfer" className="text-gray-800">계좌이체</label>
          </div>
          <div className="flex items-center p-3 border border-gray-300 rounded-lg bg-white">
            <input type="radio" id="simple" name="payment" className="mr-3" />
            <label htmlFor="simple" className="text-gray-800">간편결제</label>
          </div>
        </div>
      </div>
      
      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-start">
          <input type="checkbox" id="terms" className="mt-1 mr-3" defaultChecked />
          <label htmlFor="terms" className="text-sm text-blue-800">
            결제 서비스 이용약관에 동의합니다. (필수)
          </label>
        </div>
      </div>
      
      <Button 
        onClick={handlePayment}
        disabled={isLoading}
        className="w-full gradient-bg text-white hover:opacity-90"
        data-testid="button-complete-payment"
      >
        {isLoading ? '처리 중...' : `${amount.toLocaleString()}원 결제하기`}
      </Button>
    </div>
  );
};

export default function Subscribe() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // 로그인 상태 확인 후 적절한 페이지로 리다이렉트하는 함수
  const handleAuthCheck = () => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: '로그인 필요',
        description: '결제를 진행하려면 먼저 로그인해주세요.',
        variant: 'destructive'
      });
      setTimeout(() => {
        window.location.href = '/api/login';
      }, 1500);
      return false;
    }
    return true;
  };

  // URL에서 바로 접근한 경우에만 로그인 체크
  useEffect(() => {
    // URL 파라미터로 직접 접근한 경우가 아니라면 체크하지 않음
    const urlParams = new URLSearchParams(window.location.search);
    const directAccess = urlParams.get('direct');
    
    if (directAccess === 'true' && !isLoading && !isAuthenticated) {
      handleAuthCheck();
    }
  }, [isAuthenticated, isLoading]);

  // Get plan type from URL params
  const planType = new URLSearchParams(window.location.search).get('plan') || 'basic';
  const plan = planDetails[planType];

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

  return (
    <div className="min-h-screen bg-secondary">
      <Navbar />
      <div className="pt-16 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="bg-white shadow-xl">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-gray-900 text-center">결제하기</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-8">
                {/* Selected Plan */}
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-gray-900">선택한 상품</h3>
                  <div className="bg-gray-50 rounded-lg p-6" data-testid="selected-plan-details">
                    <h4 className="font-bold text-lg text-gray-900 mb-2">{plan.name}</h4>
                    <p className="text-gray-600 mb-4">{plan.description}</p>
                    <div className="text-2xl font-bold text-primary">{plan.price}</div>
                    {planType === 'basic' && (
                      <div className="mt-2 text-green-600 font-medium">한정 이벤트</div>
                    )}
                  </div>
                </div>

                {/* Payment Form */}
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-gray-900">결제 정보</h3>
                  <TossPaymentWidget planType={planType} amount={plan.amount} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}