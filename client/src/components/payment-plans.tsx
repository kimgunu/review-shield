import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface PlanProps {
  id: string;
  name: string;
  description: string;
  price: string;
  originalPrice?: string;
  isEvent?: boolean;
  isPopular?: boolean;
  features: string[];
  buttonText: string;
}

const plans: PlanProps[] = [
  {
    id: "basic",
    name: "네이버 리뷰 모니터링",
    description: "필요 최소한의 평판 보호",
    price: "월 0원",
    originalPrice: "월 5,500원",
    isEvent: true,
    features: [
      "악성리뷰 모니터링",
      "최대 2개 업장까지",
      "1일 이내 알림"
    ],
    buttonText: "선택하기"
  },
  {
    id: "standard",
    name: "모니터링 + 악성리뷰제거",
    description: "악성리뷰 완전 대응",
    price: "월 19,800원",
    isPopular: true,
    features: [
      "악성리뷰 모니터링",
      "권리침해신고 무제한",
      "1일 이내 조치"
    ],
    buttonText: "선택하기"
  },
  {
    id: "premium",
    name: "올인원 패키지",
    description: "완전한 평판 관리 솔루션",
    price: "월 29,800원",
    features: [
      "모니터링 + 신고 무제한",
      "전문적인 답글 대행",
      "완전한 평판 관리"
    ],
    buttonText: "선택하기"
  },
  {
    id: "pro",
    name: "프로 플랜",
    description: "전문적인 평판 관리",
    price: "월 49,800원",
    features: [
      "모든 기본 기능 포함",
      "우선 처리 서비스",
      "전담 매니저 배정",
      "월간 리포트 제공"
    ],
    buttonText: "선택하기"
  },
  {
    id: "max",
    name: "맥스 플랜",
    description: "최고급 평판 관리 솔루션",
    price: "월 99,800원",
    features: [
      "모든 프로 기능 포함",
      "24시간 모니터링",
      "즉시 대응 서비스",
      "무제한 업장 등록",
      "VIP 고객센터"
    ],
    buttonText: "선택하기"
  }
];

const additionalServices = [
  {
    id: "single",
    name: "원샷 - 악성리뷰 제거 1건",
    description: "급할 때 한번만",
    price: "1회 9,900원",
    note: "5% 미만의 확률로 상대방 이의제기 시 30일 후 재노출 가능",
    buttonText: "구매하기"
  },
  {
    id: "guide",
    name: "엑스트라 - 권리침해 신고 가이드",
    description: "나 혼자서 악성리뷰 대응",
    price: "220,000원",
    note: "PDF 형식의 상세한 가이드북 + 1:1 컨설팅 1회",
    buttonText: "구매하기"
  }
];

export default function PaymentPlans() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const handleSelectPlan = (planId: string) => {
    if (!isAuthenticated) {
      toast({
        title: "로그인이 필요합니다.",
        description: "서비스를 이용하려면 로그인이 필요합니다.",
        variant: "destructive",
      });
      setLocation("/sign-in");
      return;
    }
    setLocation(`/subscribe?plan=${planId}`);
  };

  return (
    <section id="pricing" className="py-20 bg-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-black text-secondary-foreground mb-4">
            한달 커피값으로 가게평판 지키세요
          </h2>
          <p className="text-xl text-gray-600">리뷰쉴드 네이버 리뷰 대행 올인원 서비스</p>
        </div>

        {/* Main Plans */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan) => (
            <Card key={plan.id} className={`relative bg-white shadow-xl ${plan.isPopular ? 'border-2 border-primary' : 'border-2 border-gray-200'}`}>
              {plan.isPopular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 gradient-bg text-white px-6 py-2 rounded-full text-sm font-bold">
                  인기
                </div>
              )}
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</CardTitle>
                <p className="text-gray-600 mb-6">{plan.description}</p>
                <div className="mb-6">
                  {plan.originalPrice && (
                    <div className="text-sm text-gray-500 line-through">{plan.originalPrice}</div>
                  )}
                  <div className="text-4xl font-black text-primary">{plan.price}</div>
                  {plan.isEvent && (
                    <div className="text-sm text-red-500 font-bold">이벤트 가격</div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center text-gray-700">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => handleSelectPlan(plan.id)}
                  className="w-full gradient-bg text-white hover:opacity-90"
                  data-testid={`button-select-${plan.id}`}
                >
                  {plan.buttonText}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Services */}
        <div className="grid md:grid-cols-2 gap-8">
          {additionalServices.map((service) => (
            <Card key={service.id} className="bg-white shadow-xl">
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{service.name}</h3>
                <p className="text-gray-600 mb-4">{service.description}</p>
                <div className="text-3xl font-black text-primary mb-4">{service.price}</div>
                <p className="text-sm text-gray-500 mb-6">{service.note}</p>
                <Button
                  onClick={() => handleSelectPlan(service.id)}
                  className="w-full gradient-bg text-white hover:opacity-90"
                  data-testid={`button-select-${service.id}`}
                >
                  {service.buttonText}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Event Banner */}
        <div className="gradient-bg rounded-2xl p-8 text-center text-white mt-16">
          <h2 className="text-3xl font-black mb-4">리뷰쉴드 서비스 런칭 이벤트</h2>
          <p className="text-xl mb-4">2025년 12월 31일 까지</p>
          <div className="text-2xl font-bold">LITE 5,500원에서 0원</div>
        </div>
      </div>
    </section>
  );
}