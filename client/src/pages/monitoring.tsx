
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MapPin, Star, Clock, Eye, AlertTriangle } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function MonitoringPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "로그인 필요",
        description: "서비스 이용을 위해 로그인해주세요.",
        variant: "destructive",
      });
      setLocation("/login");
      return;
    }
  }, [isAuthenticated, isLoading, toast, setLocation]);

  const { data: naverAccount, isLoading: accountLoading } = useQuery({
    queryKey: ["/api/naver-accounts"],
    retry: false,
    enabled: isAuthenticated,
  });

  if (isLoading || accountLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const mockBusinessData = {
    businessName: naverAccount?.businessName || "등록된 업장 없음",
    address: "서울시 강남구 테헤란로 123",
    rating: 4.2,
    totalReviews: 234,
    newReviews: 5,
    lastCheck: "2024-01-15 14:30",
    status: "active"
  };

  const mockRecentReviews = [
    { id: 1, author: "kim***", rating: 5, content: "정말 맛있었어요! 서비스도 친절하고 다시 오고 싶습니다.", date: "2024-01-15", isNew: true },
    { id: 2, author: "lee***", rating: 4, content: "분위기 좋고 음식도 맛있네요. 가격대비 만족스러워요.", date: "2024-01-14", isNew: true },
    { id: 3, author: "park***", rating: 3, content: "평범한 맛이었어요. 특별함은 없었습니다.", date: "2024-01-14", isNew: false },
    { id: 4, author: "choi***", rating: 5, content: "최고의 맛집! 친구들과 또 오겠습니다.", date: "2024-01-13", isNew: false },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost"
              onClick={() => setLocation('/dashboard')}
              className="text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              대시보드로 돌아가기
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-white">모니터링 현황</h1>
              <p className="text-gray-200">네이버 플레이스 리뷰 모니터링 상세 현황</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Business Overview */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0">
            <CardHeader>
              <CardTitle className="flex items-center text-xl font-bold text-gray-900">
                <MapPin className="w-5 h-5 mr-2" />
                업장 정보
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{mockBusinessData.businessName}</h3>
                  <p className="text-gray-600">{mockBusinessData.address}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-500 mr-1" />
                    <span className="font-semibold">{mockBusinessData.rating}</span>
                  </div>
                  <div className="text-gray-600">
                    총 {mockBusinessData.totalReviews}개 리뷰
                  </div>
                  <Badge variant={mockBusinessData.status === 'active' ? 'default' : 'secondary'}>
                    {mockBusinessData.status === 'active' ? '모니터링 중' : '일시정지'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0">
            <CardHeader>
              <CardTitle className="flex items-center text-xl font-bold text-gray-900">
                <Clock className="w-5 h-5 mr-2" />
                모니터링 상태
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-600">신규 리뷰</div>
                    <div className="text-2xl font-bold text-blue-600">{mockBusinessData.newReviews}개</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">마지막 확인</div>
                    <div className="text-sm font-medium">{mockBusinessData.lastCheck}</div>
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex items-center text-green-600">
                    <Eye className="w-4 h-4 mr-2" />
                    실시간 모니터링 활성화
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Reviews */}
        <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-900">최근 리뷰 현황</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockRecentReviews.map((review) => (
                <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{review.author}</span>
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-4 h-4 ${i < review.rating ? 'text-yellow-500 fill-current' : 'text-gray-300'}`} 
                          />
                        ))}
                      </div>
                      {review.isNew && (
                        <Badge variant="outline" className="bg-blue-100 text-blue-800">새로운 리뷰</Badge>
                      )}
                    </div>
                    <span className="text-sm text-gray-500">{review.date}</span>
                  </div>
                  <p className="text-gray-900">{review.content}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
