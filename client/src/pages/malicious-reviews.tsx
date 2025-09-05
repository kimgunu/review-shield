
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, AlertTriangle, Eye, Calendar, Filter } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import type { MaliciousReview } from "@shared/schema";

export default function MaliciousReviewsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [filterStatus, setFilterStatus] = useState<string>('all');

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

  const { data: maliciousReviews = [], isLoading: reviewsLoading } = useQuery<MaliciousReview[]>({
    queryKey: ["/api/malicious-reviews"],
    retry: false,lse,
    enabled: isAuthenticated,
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">대기중</Badge>;
      case 'reported':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800">신고완료</Badge>;
      case 'removed':
        return <Badge variant="outline" className="bg-green-100 text-green-800">삭제완료</Badge>;
      case 'ignored':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800">무시됨</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getDetectionLevel = (score: number | null) => {
    if (!score) return { level: '알 수 없음', color: 'text-gray-500' };
    if (score >= 80) return { level: '높음', color: 'text-red-600' };
    if (score >= 60) return { level: '중간', color: 'text-orange-600' };
    return { level: '낮음', color: 'text-yellow-600' };
  };

  const filteredReviews = maliciousReviews.filter(review => 
    filterStatus === 'all' || review.status === filterStatus
  );

  const statusCounts = {
    all: maliciousReviews.length,
    pending: maliciousReviews.filter(r => r.status === 'pending').length,
    reported: maliciousReviews.filter(r => r.status === 'reported').length,
    removed: maliciousReviews.filter(r => r.status === 'removed').length,
    ignored: maliciousReviews.filter(r => r.status === 'ignored').length,
  };

  if (isLoading) {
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
              <h1 className="text-3xl font-bold text-white">악성리뷰 내역</h1>
              <p className="text-gray-200">AI가 감지한 악성리뷰 관리</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border-0">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-gray-900">{statusCounts.all}</div>
              <div className="text-sm text-gray-600">전체</div>
            </CardContent>
          </Card>
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border-0">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">{statusCounts.pending}</div>
              <div className="text-sm text-gray-600">대기중</div>
            </CardContent>
          </Card>
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border-0">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{statusCounts.reported}</div>
              <div className="text-sm text-gray-600">신고완료</div>
            </CardContent>
          </Card>
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border-0">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{statusCounts.removed}</div>
              <div className="text-sm text-gray-600">삭제완료</div>
            </CardContent>
          </Card>
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border-0">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-gray-600">{statusCounts.ignored}</div>
              <div className="text-sm text-gray-600">무시됨</div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { key: 'all', label: '전체' },
            { key: 'pending', label: '대기중' },
            { key: 'reported', label: '신고완료' },
            { key: 'removed', label: '삭제완료' },
            { key: 'ignored', label: '무시됨' }
          ].map(({ key, label }) => (
            <Button
              key={key}
              variant={filterStatus === key ? 'default' : 'outline'}
              onClick={() => setFilterStatus(key)}
              className="text-sm"Name="text-sm"
            >
              <Filter className="w-3 h-3 mr-1" />
              {label} ({statusCounts[key as keyof typeof statusCounts]})
            </Button>
          ))}
        </div>

        {/* Reviews List */}
        <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0">
          <CardHeader>
            <CardTitle className="flex items-center text-xl font-bold text-gray-900">
              <AlertTriangle className="w-5 h-5 mr-2" />
              악성리뷰 목록
            </CardTitle>
          </CardHeader>
          <CardContent>
            {reviewsLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
              </div>
            ) : filteredReviews.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {filterStatus === 'all' 
                  ? '아직 감지된 악성리뷰가 없습니다.' 
                  : `${filterStatus} 상태의 악성리뷰가 없습니다.`
                }
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReviews.map((review) => {
                  const detection = getDetectionLevel(review.detectionScore);
                  return (
                    <div key={review.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="text-sm text-gray-500">{review.businessName}</div>
                          {getStatusBadge(review.status)}
                          <Badge variant="outline" className={`${detection.color} border-current`}>
                            위험도: {detection.level}
                          </Badge>
                        </div>
                        <div className="text-xs text-gray-500">
                          {review.createdAt && new Date(review.createdAt).toLocaleDateString('ko-KR')}
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <div className="text-sm text-gray-600 mb-1">
                          작성자: {review.reviewAuthor || '익명'}
                        </div>
                        <p className="text-gray-900 bg-gray-50 p-3 rounded border-l-4 border-red-300">
                          "{review.reviewContent}"
                        </p>
                      </div>

                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <div className="flex items-center space-x-4">
                          <span>감지 점수: {review.detectionScore || 'N/A'}</span>
                          {review.reportedAt && (
                            <span>신고일: {new Date(review.reportedAt).toLocaleDateString('ko-KR')}</span>
                          )}
                          {review.removedAt && (
                            <span>삭제일: {new Date(review.removedAt).toLocaleDateString('ko-KR')}</span>
                          )}
                        </div>
                        <Button variant="outline" size="sm">
                          <Eye className="w-3 h-3 mr-1" />
                          상세보기
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
