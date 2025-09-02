import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle } from 'lucide-react';
import { useLocation } from 'wouter';
import Navbar from "@/components/navbar";

export default function PaymentFail() {
  const [, setLocation] = useLocation();

  const urlParams = new URLSearchParams(window.location.search);
  const errorMessage = urlParams.get('message') || '결제 처리 중 오류가 발생했습니다.';

  return (
    <div className="min-h-screen bg-secondary">
      <Navbar />
      <div className="pt-16 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="bg-white shadow-xl text-center">
            <CardHeader>
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <CardTitle className="text-3xl font-bold text-gray-900">
                결제에 실패했습니다
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                  <p className="text-red-800">{errorMessage}</p>
                </div>
                <div className="text-gray-600">
                  <p className="mb-4">결제 과정에서 문제가 발생했습니다.</p>
                  <p className="text-sm">다시 시도해보시거나, 문제가 계속되면 고객센터로 문의해주세요.</p>
                </div>
                <div className="space-y-3">
                  <Button 
                    onClick={() => setLocation('/subscribe')}
                    className="w-full gradient-bg text-white hover:opacity-90"
                    data-testid="button-retry-payment"
                  >
                    다시 결제하기
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setLocation('/')}
                    className="w-full"
                    data-testid="button-go-home"
                  >
                    홈으로 돌아가기
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}