import { Shield, Trash, MessageSquare, Eye, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/navbar";
import PaymentPlans from "@/components/payment-plans";

export default function Landing() {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      
      {/* Hero Section */}
      <section id="hero" className="hero-gradient min-h-screen flex items-center justify-center pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-black mb-6 text-white leading-tight">
            네이버 플레이스 내 가게 평판,<br />
            <span className="gradient-bg bg-clip-text text-transparent">리뷰쉴드로 지킵니다.</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            누가, 언제, 악성리뷰를 달지 모르는 요즘.<br />
            단 한건의 악성 리뷰가 가게 평판을 무너뜨릴 수 있는 요즘.<br />
            리뷰쉴드로 평판을 지켜보세요
          </p>
          <Button 
            onClick={() => scrollToSection('pricing')}
            className="gradient-bg text-white text-xl px-8 py-4 rounded-xl hover:opacity-90 transition-all transform hover:scale-105"
            data-testid="button-get-started"
          >
            <Shield className="mr-2" />
            시작하기
          </Button>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-20 bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-12">
            <div className="bg-gray-200 rounded-xl p-8 max-w-md mx-auto">
              <div className="text-6xl mb-4">😡</div>
              <p className="text-secondary-foreground text-lg">악성 리뷰 예시</p>
            </div>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-secondary-foreground mb-6">
            말도 안되는 악성리뷰 하나에<br />떨어지는 평판
          </h2>
          <h3 className="text-2xl md:text-4xl font-bold text-primary mb-12">
            리뷰쉴드로 한번에!<br />네이버 리뷰 모니터링, 삭제, 답글관리
          </h3>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Service 1 */}
            <div className="service-card bg-card rounded-2xl p-8 text-center border border-border">
              <div className="w-20 h-20 gradient-bg rounded-full flex items-center justify-center mx-auto mb-6">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-card-foreground mb-4">악성·허위리뷰 알림</h3>
              <p className="text-muted-foreground mb-6">
                네이버 플레이스에<br />
                악성리뷰가 올라오면<br />
                사장님께 알려드립니다.
              </p>
              <div className="gradient-bg text-white py-2 px-4 rounded-lg inline-block font-bold">
                영업일 기준 1일 이내 보고
              </div>
            </div>

            {/* Service 2 */}
            <div className="service-card bg-card rounded-2xl p-8 text-center border border-border">
              <div className="w-20 h-20 gradient-bg rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-card-foreground mb-4">악성·허위리뷰 제거</h3>
              <p className="text-muted-foreground mb-6">
                네이버 플레이스에 올라온<br />
                악성 리뷰를 '권리침해 신고'를 통해<br />
                삭제처리합니다.
              </p>
              <div className="gradient-bg text-white py-2 px-4 rounded-lg inline-block font-bold">
                영업일 기준 1일 이내 조치
              </div>
            </div>

            {/* Service 3 */}
            <div className="service-card bg-card rounded-2xl p-8 text-center border border-border">
              <div className="w-20 h-20 gradient-bg rounded-full flex items-center justify-center mx-auto mb-6">
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-card-foreground mb-4">리뷰답글대행</h3>
              <p className="text-muted-foreground mb-6">
                네이버 플레이스에 올라온<br />
                모든 리뷰에 정성스럽고 전문적인 답글을<br />
                달아드립니다.
              </p>
              <div className="gradient-bg text-white py-2 px-4 rounded-lg inline-block font-bold">
                영업일 기준 1일 이내 작성
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <PaymentPlans />
    </div>
  );
}
