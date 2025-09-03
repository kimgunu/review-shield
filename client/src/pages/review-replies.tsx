
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MessageSquare, Eye, Calendar, Filter } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import type { ReviewReply } from "@shared/schema";

export default function ReviewRepliesPage() {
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

  const { data: reviewReplies = [], isLoading: repliesLoading } = useQuery<ReviewReply[]>({
    queryKey: ["/api/review-replies"],
    retry: false,
    enabled: isAuthenticated,
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800">임시저장</Badge>;
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">대기중</Badge>;
      case 'published':
        return <Badge variant="outline" className="bg-green-100 text-green-800">답글완료</Badge>;
      case 'failed':
        return <Badge variant="outline" className="bg-red-100 text-red-800">실패</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredReplies = reviewReplies.filter(reply => 
    filterStatus === 'all' || reply.status === filterStatus
  );

  const statusCounts = {
    all: reviewReplies.length,
    draft: reviewReplies.filter(r => r.status === 'draft').length,
    pending: reviewReplies.filter(r => r.status === 'pending').length,
    published: reviewReplies.filter(r => r.status === 'published').length,
    failed: reviewReplies.filter(r => r.status === 'failed').length,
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
              <h1 className="text-3xl font-bold text-white">리뷰답글 내역</h1>
              <p className="text-gray-200">AI가 생성한 리뷰답글 관리</p>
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
              <div className="text-2xl font-bold text-gray-600">{statusCounts.draft}</div>
              <div className="text-sm text-gray-600">임시저장</div>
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
              <div className="text-2xl font-bold text-green-600">{statusCounts.published}</div>
              <div className="text-sm text-gray-600">답글완료</div>
            </CardContent>
          </Card>
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border-0">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{statusCounts.failed}</div>
              <div className="text-sm text-gray-600">실패</div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { key: 'all', label: '전체' },
            { key: 'draft', label: '임시저장' },
            { key: 'pending', label: '대기중' },
            { key: 'published', label: '답글완료' },
            { key: 'failed', label: '실패' }
          ].map(({ key, label }) => (
            <Button
              key={key}
              variant={filterStatus === key ? 'default' : 'outline'}
              onClick={() => setFilterStatus(key)}
              className="text-sm"
            >
              <Filter className="w-3 h-3 mr-1" />
              {label} ({statusCounts[key as keyof typeof statusCounts]})
            </Button>
          ))}
        </div>

        {/* Replies List */}
        <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0">
          <CardHeader>
            <CardTitle className="flex items-center text-xl font-bold text-gray-900">
              <MessageSquare className="w-5 h-5 mr-2" />
              답글 목록
            </CardTitle>
          </CardHeader>
          <CardContent>
            {repliesLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
              </div>
            ) : filteredReplies.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {filterStatus === 'all' 
                  ? '아직 작성된 답글이 없습니다.' 
                  : `${filterStatus} 상태의 답글이 없습니다.`
                }
              </div>
            ) : (
              <div className="space-y-6">
                {filteredReplies.map((reply) => (
                  <div key={reply.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="text-sm text-gray-500">{reply.businessName}</div>
                        {getStatusBadge(reply.status)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {reply.createdAt && new Date(reply.createdAt).toLocaleDateString('ko-KR')}
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {/* Original Review */}
                      <div>
                        <div className="text-sm text-gray-600 mb-2">원본 리뷰</div>
                        <div className="bg-gray-50 p-3 rounded border-l-4 border-gray-300">
                          <p className="text-gray-800">"{reply.originalReview}"</p>
                        </div>
                      </div>

                      {/* Reply Content */}
                      <div>
                        <div className="text-sm text-gray-600 mb-2">AI 생성 답글</div>
                        <div className="bg-blue-50 p-3 rounded border-l-4 border-blue-300">
                          <p className="text-blue-800 italic">"{reply.replyContent}"</p>
                        </div>
                      </div>

                      {/* Additional Info */}
                      {reply.publishedAt && (
                        <div className="text-xs text-gray-500">
                          답글 등록일: {new Date(reply.publishedAt).toLocaleDateString('ko-KR')}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end mt-4">
                      <Button variant="outline" size="sm">
                        <Eye className="w-3 h-3 mr-1" />
                        상세보기
                      </Button>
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
