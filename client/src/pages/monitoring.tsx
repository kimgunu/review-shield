import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MapPin, Star, Clock, Eye, AlertTriangle } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";

export default function MonitoringPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [recentReviews, setRecentReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [businessData, setBusinessData] = useState({});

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
    onSuccess: async (accountData) => {
      if (accountData?.businessName) {
        setBusinessData({
          businessName: accountData.businessName,
          address: "업장 정보 로딩 중...",
          rating: 0,
          totalReviews: 0,
          newReviews: 0,
          lastCheck: "확인 중...",
          status: "active"
        });
        setReviewsLoading(true);

        try {
          console.log('Fetching business info for:', accountData.businessName);
          
          // 업장 정보 조회
          const businessResponse = await fetch(`/api/business-info/${encodeURIComponent(accountData.businessName)}`);
          console.log('Business response status:', businessResponse.status);
          
          if (businessResponse.ok) {
            const businessInfo = await businessResponse.json();
            console.log('Business info received:', businessInfo);
            
            setBusinessData(prev => ({
              ...prev,
              address: businessInfo.address || "주소 정보 없음",
              rating: businessInfo.rating || 0,
              totalReviews: businessInfo.totalReviews || 0,
              lastCheck: new Date().toLocaleString('ko-KR')
            }));
          } else {
            console.warn('Business info fetch failed:', await businessResponse.text());
          }

          // 리뷰 정보 조회
          const reviewsResponse = await fetch(`/api/business-reviews/${encodeURIComponent(accountData.businessName)}`);
          console.log('Reviews response status:', reviewsResponse.status);
          
          if (reviewsResponse.ok) {
            const reviewsData = await reviewsResponse.json();
            console.log('Reviews received:', reviewsData.length);
            
            setRecentReviews(reviewsData.slice(0, 5)); // 최근 5개만 표시
            setBusinessData(prev => ({ 
              ...prev, 
              newReviews: reviewsData.filter((r: any) => r.isNew).length 
            }));
          } else {
            console.warn('Reviews fetch failed:', await reviewsResponse.text());
          }

        } catch (error) {
          console.error("Error fetching Naver Place data:", error);
          toast({
            title: "데이터 로딩 실패",
            description: "업장 또는 리뷰 정보를 불러오는데 실패했습니다. 시뮬레이션 데이터를 표시합니다.",
            variant: "destructive",
          });
          
          // 기본 시뮬레이션 데이터 설정
          setBusinessData(prev => ({
            ...prev,
            address: "서울시 강남구 테헤란로 123",
            rating: 4.3,
            totalReviews: 187,
            newReviews: 3,
            lastCheck: new Date().toLocaleString('ko-KR')
          }));
        } finally {
          setReviewsLoading(false);
        }
      } else {
        setBusinessData({ businessName: "등록된 업장 없음" });
        setReviewsLoading(false);
      }
    },
    onError: (error) => {
      console.error("Error fetching Naver account:", error);
      toast({
        title: "네이버 계정 로딩 실패",
        description: "네이버 계정 정보를 불러오는데 실패했습니다.",
        variant: "destructive",
      });
      setBusinessData({ businessName: "업장 정보 로딩 실패" });
      setReviewsLoading(false);
    }
  });근 정보 없음",
            status: businessInfo.status || "active"
          }));

          // Fetch recent reviews
          const reviewsResponse = await fetch(`/api/naver-place/reviews/${encodeURIComponent(accountData.businessName)}`);
          const reviewsData = await reviewsResponse.json();
          setRecentReviews(reviewsData.reviews.map(review => ({
            id: review.id,
            author: review.user.name || "익명",
            rating: review.rating,
            content: review.comment,
            date: review.date,
            isNew: (new Date(review.date) > new Date(businessInfo.lastChecked)) || false, // Simple check, might need refinement
            isMalicious: review.isMalicious || false,
            maliciousScore: review.maliciousScore || 0,
            detectionReason: review.detectionReason || null
          })));
          setBusinessData(prev => ({ ...prev, newReviews: reviewsData.newReviewsCount || 0 }));

        } catch (error) {
          console.error("Error fetching Naver Place data:", error);
          toast({
            title: "데이터 로딩 실패",
            description: "업장 또는 리뷰 정보를 불러오는데 실패했습니다.",
            variant: "destructive",
          });
        } finally {
          setReviewsLoading(false);
        }
      } else {
        setBusinessData({ businessName: "등록된 업장 없음" });
      }
    },
    onError: (error) => {
      console.error("Error fetching Naver account:", error);
      toast({
        title: "네이버 계정 로딩 실패",
        description: "네이버 계정 정보를 불러오는데 실패했습니다.",
        variant: "destructive",
      });
      setBusinessData({ businessName: "업장 정보 로딩 실패" });
    }
  });

  if (isLoading || accountLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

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
                  <h3 className="text-lg font-bold text-gray-900">{businessData.businessName || "등록된 업장 없음"}</h3>
                  <p className="text-gray-600">{businessData.address}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-500 mr-1" />
                    <span className="font-semibold">{businessData.rating}</span>
                  </div>
                  <div className="text-gray-600">
                    총 {businessData.totalReviews}개 리뷰
                  </div>
                  <Badge variant={businessData.status === 'active' ? 'default' : 'secondary'}>
                    {businessData.status === 'active' ? '모니터링 중' : '일시정지'}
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
                    <div className="text-2xl font-bold text-blue-600">{businessData.newReviews || 0}개</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">마지막 확인</div>
                    <div className="text-sm font-medium">{businessData.lastCheck}</div>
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
        <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0 mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center text-xl font-bold text-gray-900">
                <Star className="w-5 h-5 mr-2" />
                최근 리뷰
              </CardTitle>
              <Button
                onClick={async () => {
                  if (naverAccount?.businessName) {
                    try {
                      const response = await fetch(`/api/scan-malicious-reviews/${encodeURIComponent(naverAccount.businessName)}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' }
                      });
                      const result = await response.json();
                      toast({
                        title: "스캔 완료",
                        description: `${result.scannedReviews}개 리뷰 중 ${result.detectedMalicious}개의 악성 리뷰를 발견했습니다.`,
                      });
                      // Refresh reviews after scan
                      const refreshResponse = await fetch(`/api/naver-place/reviews/${encodeURIComponent(naverAccount.businessName)}`);
                      const refreshData = await refreshResponse.json();
                      setRecentReviews(refreshData.reviews.map(review => ({
                        id: review.id,
                        author: review.user.name || "익명",
                        rating: review.rating,
                        content: review.comment,
                        date: review.date,
                        isMalicious: review.isMalicious || false,
                        maliciousScore: review.maliciousScore || 0,
                        detectionReason: review.detectionReason || null
                      })));
                    } catch (error) {
                      toast({
                        title: "스캔 실패",
                        description: "악성 리뷰 스캔에 실패했습니다.",
                        variant: "destructive",
                      });
                    }
                  }
                }}
                variant="outline"
                size="sm"
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <AlertTriangle className="w-4 h-4 mr-1" />
                악성 리뷰 스캔
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {reviewsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full mx-auto mb-2" />
                <p className="text-gray-500">리뷰를 불러오는 중...</p>
              </div>
            ) : recentReviews.length === 0 ? (
              <p className="text-center text-gray-500 py-8">아직 리뷰가 없습니다.</p>
            ) : (
              <div className="space-y-4">
                {recentReviews.map((review) => (
                  <div key={review.id} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">{review.author}</span>
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating ? "text-yellow-500" : "text-gray-300"
                              }`}
                              fill="currentColor"
                            />
                          ))}
                        </div>
                        {review.isNew && (
                          <Badge variant="success" className="bg-green-100 text-green-800 text-xs">NEW</Badge>
                        )}
                        {review.isMalicious && (
                          <Badge variant="destructive" className="bg-red-100 text-red-800 text-xs">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            악성 의심 ({review.maliciousScore}%)
                          </Badge>
                        )}
                      </div>
                      <span className="text-sm text-gray-500">{review.date}</span>
                    </div>
                    <p className="text-gray-700">{review.content}</p>
                    {review.detectionReason && (
                      <p className="text-xs text-red-600 mt-2">탐지 이유: {review.detectionReason}</p>
                    )}

                    {/* 답글 생성 버튼 */}
                    <div className="mt-3 flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          if (businessData?.businessName) {
                            try {
                              const response = await fetch('/api/generate-reply', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  reviewId: review.id,
                                  reviewContent: review.content,
                                  reviewRating: review.rating,
                                  businessName: businessData.businessName
                                })
                              });
                              const result = await response.json();
                              toast({
                                title: "답글 생성 완료",
                                description: "자동 생성된 답글이 저장되었습니다.",
                              });
                            } catch (error) {
                              toast({
                                title: "답글 생성 실패",
                                description: "답글 생성에 실패했습니다.",
                                variant: "destructive",
                              });
                            }
                          }
                        }}
                        className="text-blue-600 border-blue-200 hover:bg-blue-50"
                      >
                        답글 생성
                      </Button>
                      {review.isMalicious && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-200 hover:bg-red-50"
                        >
                          신고하기
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}