
import { useEffect, useState, useRef } from 'react';
import { loadTossPayments } from '@tosspayments/payment-sdk';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { CheckCircle, Shield, ArrowLeft, CreditCard, Smartphone, Building } from 'lucide-react';

const planDetails: Record<string, { name: string; price: string; description: string; amount: number; features: string[] }> = {
  basic: { 
    name: '네이버 리뷰 모니터링', 
    price: '월 0원 (이벤트)', 
    description: '필요 최소한의 평판 보호', 
    amount: 0,
    features: ['악성리뷰 모니터링', '최대 2개 업장까지', '1일 이내 알림']
  },
  standard: { 
    name: '모니터링 + 악성리뷰제거', 
    price: '월 19,800원', 
    description: '악성리뷰 완전 대응', 
    amount: 19800,
    features: ['악성리뷰 모니터링', '권리침해신고 무제한', '1일 이내 조치']
  },
  premium: { 
    name: '올인원 패키지', 
    price: '월 29,800원', 
    description: '완전한 평판 관리 솔루션', 
    amount: 29800,
    features: ['모니터링 + 신고 무제한', '전문적인 답글 대행', '완전한 평판 관리']
  },
  pro: { 
    name: '프로 플랜', 
    price: '월 49,800원', 
    description: '전문적인 평판 관리', 
    amount: 49800,
    features: ['모든 기본 기능 포함', '우선 처리 서비스', '전담 매니저 배정', '월간 리포트 제공']
  },
  max: { 
    name: '맥스 플랜', 
    price: '월 99,800원', 
    description: '최고급 평판 관리 솔루션', 
    amount: 99800,
    features: ['모든 프로 기능 포함', '24시간 모니터링', '즉시 대응 서비스', '무제한 업장 등록', 'VIP 고객센터']
  },
  single: { 
    name: '원샷 - 악성리뷰 제거 1건', 
    price: '1회 9,900원', 
    description: '급할 때 한번만', 
    amount: 9900,
    features: ['단일 악성리뷰 제거', '5일 이내 처리', '이의제기 대응']
  },
  guide: { 
    name: '엑스트라 - 권리침해 신고 가이드', 
    price: '220,000원', 
    description: '나 혼자서 악성리뷰 대응', 
    amount: 220000,
    features: ['PDF 전자책', '상세한 신고 방법', '실전 케이스 스터디', '1:1 컨설팅 1회']
  }
};

const TossPaymentWidget = ({ planType, amount }: { planType: string; amount: number }) => {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuth();
  const paymentWidgetRef = useRef<any>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('card');
  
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
    if (!isAuthenticated) {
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
      
      // 결제 요청 - 선택된 결제 방법에 따라
      const paymentMethodMap = {
        card: '카드',
        transfer: '계좌이체',
        simple: '간편결제'
      };
      
      await paymentWidgetRef.current.requestPayment(paymentMethodMap[selectedPaymentMethod as keyof typeof paymentMethodMap], {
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
      if (!isAuthenticated) {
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
      <div className="space-y-8">
        <div className="text-center p-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border-2 border-green-200">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-green-800 mb-2">🎉 런칭 이벤트 무료 구독</h3>
          <p className="text-green-700 mb-4 text-lg">지금 가입하시면 모니터링 서비스를 무료로 이용하실 수 있습니다.</p>
          <div className="text-sm text-green-600 bg-green-100 rounded-lg px-4 py-2 inline-block">
            2025년 12월 31일까지 한정
          </div>
        </div>
        <Button 
          onClick={handleFreePlan}
          disabled={isLoading}
          className="w-full h-14 text-lg font-bold bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg"
          data-testid="button-complete-free-plan"
        >
          {isLoading ? '처리 중...' : '🚀 무료 구독 시작하기'}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 결제 수단 선택 */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border-2 border-blue-200">
        <h4 className="font-bold text-2xl text-gray-900 mb-6 flex items-center">
          <CreditCard className="w-6 h-6 mr-3 text-blue-600" />
          결제 수단 선택
        </h4>
        <div className="grid gap-4">
          <div 
            className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
              selectedPaymentMethod === 'card' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-300'
            }`}
            onClick={() => setSelectedPaymentMethod('card')}
          >
            <input 
              type="radio" 
              id="card" 
              name="payment" 
              className="mr-4 w-5 h-5" 
              checked={selectedPaymentMethod === 'card'}
              onChange={() => setSelectedPaymentMethod('card')}
            />
            <CreditCard className="w-6 h-6 mr-3 text-blue-600" />
            <label htmlFor="card" className="text-gray-800 font-medium text-lg cursor-pointer">신용카드 / 체크카드</label>
          </div>
          <div 
            className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
              selectedPaymentMethod === 'transfer' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-300'
            }`}
            onClick={() => setSelectedPaymentMethod('transfer')}
          >
            <input 
              type="radio" 
              id="transfer" 
              name="payment" 
              className="mr-4 w-5 h-5" 
              checked={selectedPaymentMethod === 'transfer'}
              onChange={() => setSelectedPaymentMethod('transfer')}
            />
            <Building className="w-6 h-6 mr-3 text-green-600" />
            <label htmlFor="transfer" className="text-gray-800 font-medium text-lg cursor-pointer">계좌이체</label>
          </div>
          <div 
            className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
              selectedPaymentMethod === 'simple' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-300'
            }`}
            onClick={() => setSelectedPaymentMethod('simple')}
          >
            <input 
              type="radio" 
              id="simple" 
              name="payment" 
              className="mr-4 w-5 h-5" 
              checked={selectedPaymentMethod === 'simple'}
              onChange={() => setSelectedPaymentMethod('simple')}
            />
            <Smartphone className="w-6 h-6 mr-3 text-purple-600" />
            <label htmlFor="simple" className="text-gray-800 font-medium text-lg cursor-pointer">간편결제 (카카오페이, 페이코 등)</label>
          </div>
        </div>
      </div>
      
      {/* 약관 동의 */}
      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 border-2 border-yellow-200">
        <div className="flex items-start">
          <input type="checkbox" id="terms" className="mt-1 mr-4 w-5 h-5" defaultChecked />
          <label htmlFor="terms" className="text-gray-800 font-medium">
            <span className="text-lg">결제 서비스 이용약관에 동의합니다.</span>
            <span className="text-red-500 ml-1">(필수)</span>
          </label>
        </div>
      </div>
      
      {/* 결제 버튼 */}
      <Button 
        onClick={handlePayment}
        disabled={isLoading}
        className="w-full h-16 text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg transform hover:scale-105 transition-all"
        data-testid="button-complete-payment"
      >
        {isLoading ? (
          <div className="flex items-center">
            <div className="animate-spin w-6 h-6 border-3 border-white border-t-transparent rounded-full mr-3" />
            처리 중...
          </div>
        ) : (
          `💳 ${amount.toLocaleString()}원 결제하기`
        )}
      </Button>
    </div>
  );
};

export default function Subscribe() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // 로그인 체크
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: '로그인 필요',
        description: '결제를 진행하려면 먼저 로그인해주세요.',
        variant: 'destructive'
      });
      setTimeout(() => {
        setLocation('/sign-in');
      }, 1500);
      return;
    }
  }, [isAuthenticated, isLoading, toast, setLocation]);

  // Get plan type from URL params
  const planType = new URLSearchParams(window.location.search).get('plan') || 'basic';
  const plan = planDetails[planType];

  // 로딩 중이거나 인증되지 않은 경우
  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-6" />
          <p className="text-gray-600 text-lg">{isLoading ? '로딩 중...' : '로그인 페이지로 이동 중...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* 헤더 네비게이션 */}
      <div className="bg-white shadow-lg border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button 
              onClick={() => setLocation('/')}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              메인으로 돌아가기
            </button>
            <div className="flex items-center">
              <img src="/assets/logo.png" alt="리뷰쉴드" className="h-8 w-auto" />
            </div>
            <div className="w-32"></div> {/* 공간 확보용 */}
          </div>
        </div>
      </div>

      {/* 메인 컨텐츠 */}
      <div className="py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* 페이지 타이틀 */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
              🛡️ 결제하기
            </h1>
            <p className="text-xl text-gray-600">안전한 결제로 평판 관리를 시작하세요</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* 선택한 상품 정보 */}
            <div className="space-y-8">
              <Card className="bg-white shadow-2xl border-0 rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
                  <h3 className="text-2xl font-bold text-white mb-2">선택한 상품</h3>
                  <p className="text-blue-100">구독하시는 서비스의 상세 정보입니다</p>
                </div>
                <CardContent className="p-8">
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h4>
                      <p className="text-gray-600 text-lg">{plan.description}</p>
                    </div>
                    
                    <div className="bg-gray-50 rounded-xl p-6">
                      <div className="text-4xl font-black text-blue-600 mb-2">{plan.price}</div>
                      {planType === 'basic' && (
                        <div className="text-lg text-red-500 font-bold">🔥 런칭 이벤트 특가</div>
                      )}
                    </div>

                    <div>
                      <h5 className="text-lg font-bold text-gray-900 mb-4">포함 서비스</h5>
                      <ul className="space-y-3">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-center text-gray-700">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                            <span className="text-lg">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 보안 안내 */}
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl">
                <CardContent className="p-6">
                  <div className="flex items-start">
                    <Shield className="w-8 h-8 text-green-600 mr-4 mt-1" />
                    <div>
                      <h4 className="text-lg font-bold text-green-800 mb-2">안전한 결제</h4>
                      <p className="text-green-700">토스페이먼츠의 보안 결제 시스템으로 안전하게 결제하실 수 있습니다.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 결제 폼 */}
            <div className="space-y-8">
              <Card className="bg-white shadow-2xl border-0 rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6">
                  <h3 className="text-2xl font-bold text-white mb-2">결제 정보</h3>
                  <p className="text-purple-100">결제 방법을 선택하고 진행해주세요</p>
                </div>
                <CardContent className="p-8">
                  <TossPaymentWidget planType={planType} amount={plan.amount} />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
