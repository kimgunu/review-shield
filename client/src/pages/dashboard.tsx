import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Eye, TrendingUp, Link, LogOut, Home } from "lucide-react";
import { useLocation } from "wouter";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { MaliciousReview, ReviewReply } from "@shared/schema";

export default function Dashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "로그인 필요",
        description: "서비스 이용을 위해 로그인해주세요.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: maliciousReviews = [], isLoading: reviewsLoading } = useQuery<MaliciousReview[]>({
    queryKey: ["/api/malicious-reviews"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: reviewReplies = [], isLoading: repliesLoading } = useQuery<ReviewReply[]>({
    queryKey: ["/api/review-replies"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: naverAccount } = useQuery({
    queryKey: ["/api/naver-accounts"],
    retry: false,
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const getSubscriptionPlanName = (plan: string) => {
    switch (plan) {
      case 'basic': return '네이버 리뷰 모니터링';
      case 'standard': return '모니터링 + 악성리뷰제거';
      case 'premium': return '올인원 패키지';
      default: return '구독 없음';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">대기중</Badge>;
      case 'reported':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800">신고완료</Badge>;
      case 'removed':
        return <Badge variant="outline" className="bg-green-100 text-green-800">삭제완료</Badge>;
      case 'published':
        return <Badge variant="outline" className="bg-green-100 text-green-800">답글완료</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white" data-testid="dashboard-title">대시보드</h1>
              <p className="text-gray-200" data-testid="user-welcome">
                {user?.firstName || user?.email}님의 리뷰쉴드 서비스 현황
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost"
                onClick={() => setLocation('/')}
                className="text-white hover:bg-white/20 transition-all duration-200"
                data-testid="button-home"
              >
                <Home className="w-4 h-4 mr-2" />
                홈
              </Button>
              {!naverAccount && (
                <Button 
                  onClick={() => setLocation('/naver-setup')}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all duration-200"
                  data-testid="button-naver-connect"
                >
                  <Link className="w-4 h-4 mr-2" />
                  네이버 연동
                </Button>
              )}
              <Button 
                variant="ghost"
                onClick={async () => {
                  try {
                    await fetch('/api/logout', { method: 'POST' });
                    // 로그아웃 후 메인 페이지로 이동
                    window.location.href = '/';
                  } catch (error) {
                    console.error('Logout error:', error);
                    window.location.href = '/';
                  }
                }}
                className="text-white hover:bg-white/20 transition-all duration-200"
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                로그아웃
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Subscription Status */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">구독 상태</h3>
                <Crown className="w-6 h-6 text-primary" />
              </div>
              <div className="text-sm text-gray-600 mb-2">현재 플랜</div>
              <div className="text-xl font-bold text-primary" data-testid="subscription-plan">
                {getSubscriptionPlanName(user?.subscriptionPlan || '')}
              </div>
              <div className="text-sm text-gray-500 mt-2" data-testid="next-billing">
                다음 결제일: 2024.02.15
              </div>
            </CardContent>
          </Card>

          <Card 
            className="bg-white/95 backdrop-blur-sm shadow-2xl border-0 cursor-pointer hover:shadow-3xl transition-shadow"
            onClick={() => setLocation('/monitoring')}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">모니터링 현황</h3>
                <Eye className="w-6 h-6 text-blue-500" />
              </div>
              <div className="text-sm text-gray-600 mb-2">등록된 업장</div>
              <div className="text-xl font-bold text-blue-600" data-testid="business-count">
                {naverAccount ? 1 : 0}개
              </div>
              <div className="text-sm text-gray-500 mt-2">오늘 확인된 리뷰: 5개</div>
            </CardContent>
          </Card>

          <Card 
            className="bg-white/95 backdrop-blur-sm shadow-2xl border-0 cursor-pointer hover:shadow-3xl transition-shadow"
            onClick={() => {
              // 처리 현황 종합 페이지로 이동하거나 모달을 띄울 수 있습니다
              toast({
                title: "처리 현황",
                description: `총 ${maliciousReviews.length + reviewReplies.length}건이 처리되었습니다.`,
              });
            }}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">처리 현황</h3>
                <TrendingUp className="w-6 h-6 text-green-500" />
              </div>
              <div className="text-sm text-gray-600 mb-2">이번 달 처리</div>
              <div className="text-xl font-bold text-green-600" data-testid="total-processed">
                {maliciousReviews.length + reviewReplies.length}건
              </div>
              <div className="text-sm text-gray-500 mt-2">
                답글: {reviewReplies.length}개, 신고: {maliciousReviews.length}개
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Activity Sections */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Malicious Reviews */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0">
            <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => setLocation('/malicious-reviews')}>
              <CardTitle className="text-xl font-bold text-gray-900 flex items-center justify-between">
                악성리뷰 내역
                <Eye className="w-5 h-5 text-gray-400" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              {reviewsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
                </div>
              ) : maliciousReviews.length === 0 ? (
                <div className="text-center py-8 text-gray-500" data-testid="no-malicious-reviews">
                  아직 감지된 악성리뷰가 없습니다.
                </div>
              ) : (
                <div className="space-y-4">
                  {maliciousReviews.slice(0, 3).map((review) => (
                    <div key={review.id} className="border border-gray-200 rounded-lg p-4" data-testid={`malicious-review-${review.id}`}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="text-sm text-gray-500" data-testid={`business-name-${review.id}`}>
                          {review.businessName}
                        </div>
                        {getStatusBadge(review.status)}
                      </div>
                      <p className="text-gray-900 mb-2" data-testid={`review-content-${review.id}`}>
                        "{review.reviewContent}"
                      </p>
                      <div className="text-xs text-gray-500">
                        {review.createdAt && new Date(review.createdAt).toLocaleDateString('ko-KR')} - 
                        {review.status === 'reported' ? ' 권리침해신고 접수' : ' 감지됨'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Review Replies */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0">
            <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => setLocation('/review-replies')}>
              <CardTitle className="text-xl font-bold text-gray-900 flex items-center justify-between">
                리뷰답글 내역
                <Eye className="w-5 h-5 text-gray-400" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              {repliesLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
                </div>
              ) : reviewReplies.length === 0 ? (
                <div className="text-center py-8 text-gray-500" data-testid="no-review-replies">
                  아직 작성된 답글이 없습니다.
                </div>
              ) : (
                <div className="space-y-4">
                  {reviewReplies.slice(0, 3).map((reply) => (
                    <div key={reply.id} className="border border-gray-200 rounded-lg p-4" data-testid={`review-reply-${reply.id}`}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="text-sm text-gray-500" data-testid={`reply-business-${reply.id}`}>
                          {reply.businessName}
                        </div>
                        {getStatusBadge(reply.status)}
                      </div>
                      <p className="text-gray-900 mb-2" data-testid={`original-review-${reply.id}`}>
                        "{reply.originalReview}"
                      </p>
                      <p className="text-blue-600 text-sm italic mb-2" data-testid={`reply-content-${reply.id}`}>
                        → "{reply.replyContent}"
                      </p>
                      <div className="text-xs text-gray-500">
                        {reply.createdAt && new Date(reply.createdAt).toLocaleDateString('ko-KR')}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
