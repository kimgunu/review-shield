import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Users, 
  CreditCard, 
  AlertTriangle, 
  MessageSquare,
  TrendingUp,
  DollarSign,
  Shield,
  Send,
  Flag,
  X,
  Eye
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import type { User, MaliciousReview, ReviewReply } from "@shared/schema";

type AdminSection = 'overview' | 'customers' | 'payments' | 'reviews' | 'replies';

export default function AdminDashboard() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // 관리자 권한 확인
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || (user && user.role !== 'admin'))) {
      toast({
        title: user?.role !== 'admin' ? '접근 권한 없음' : '로그인 필요',
        description: user?.role !== 'admin' ? 
          '관리자만 접근할 수 있습니다.' : 
          '관리자 페이지 접근을 위해 로그인해주세요.',
        variant: 'destructive'
      });
      setTimeout(() => {
        window.location.href = !isAuthenticated ? '/login' : '/dashboard';
      }, 1500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  // 로딩 중이거나 권한이 없는 경우
  if (isLoading || !isAuthenticated || !user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-white border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-white">
            {isLoading ? '로딩 중...' : 
             !isAuthenticated ? '로그인 페이지로 이동 중...' :
             '대시보드로 이동 중...'}
          </p>
        </div>
      </div>
    );
  }

  // Data queries
  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    retry: false,
  });

  const { data: allMaliciousReviews = [], isLoading: reviewsLoading } = useQuery<MaliciousReview[]>({
    queryKey: ["/api/admin/malicious-reviews"],
    retry: false,
  });

  const { data: allReviewReplies = [], isLoading: repliesLoading } = useQuery<ReviewReply[]>({
    queryKey: ["/api/admin/review-replies"],
    retry: false,
  });

  // Mutations
  const updateReviewStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/admin/malicious-reviews/${id}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/malicious-reviews"] });
      toast({
        title: "상태 업데이트",
        description: "악성리뷰 상태가 업데이트되었습니다.",
      });
    },
  });

  const createReplyMutation = useMutation({
    mutationFn: async (replyData: any) => {
      const response = await apiRequest("POST", "/api/admin/review-replies", replyData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/review-replies"] });
      toast({
        title: "답글 등록",
        description: "답글이 성공적으로 등록되었습니다.",
      });
    },
  });

  const updateReplyStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/admin/review-replies/${id}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/review-replies"] });
      toast({
        title: "상태 업데이트",
        description: "답글 상태가 업데이트되었습니다.",
      });
    },
  });

  // Statistics
  const activeUsers = users.filter(user => user.subscriptionStatus === 'active').length;
  const totalRevenue = users.filter(user => user.subscriptionStatus === 'active').length * 19800; // Average
  const processedReviews = allMaliciousReviews.filter(r => r.status !== 'pending').length;
  const totalReplies = allReviewReplies.filter(r => r.status === 'published').length;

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
      case 'active':
        return <Badge variant="outline" className="bg-green-100 text-green-800">활성</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Admin Header */}
      <div className="bg-black/30 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-white" data-testid="admin-title">리뷰쉴드 관리자 패널</h1>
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
              className="text-white hover:text-gray-300 border-white/20 hover:bg-white/10"
              data-testid="button-admin-logout"
            >
              로그아웃
            </Button>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-black/20 backdrop-blur-sm border-r border-white/10 text-white min-h-screen">
          <div className="p-6">
            <nav className="space-y-2">
              <Button
                variant={activeSection === 'overview' ? 'secondary' : 'ghost'}
                onClick={() => setActiveSection('overview')}
                className="w-full justify-start text-white hover:bg-white/10 border-0"
                data-testid="nav-overview"
              >
                <TrendingUp className="w-4 h-4 mr-3" />
                대시보드
              </Button>
              <Button
                variant={activeSection === 'customers' ? 'secondary' : 'ghost'}
                onClick={() => setActiveSection('customers')}
                className="w-full justify-start text-white hover:bg-white/10 border-0"
                data-testid="nav-customers"
              >
                <Users className="w-4 h-4 mr-3" />
                고객 관리
              </Button>
              <Button
                variant={activeSection === 'payments' ? 'secondary' : 'ghost'}
                onClick={() => setActiveSection('payments')}
                className="w-full justify-start text-white hover:bg-white/10 border-0"
                data-testid="nav-payments"
              >
                <CreditCard className="w-4 h-4 mr-3" />
                결제 관리
              </Button>
              <Button
                variant={activeSection === 'reviews' ? 'secondary' : 'ghost'}
                onClick={() => setActiveSection('reviews')}
                className="w-full justify-start text-white hover:bg-white/10 border-0"
                data-testid="nav-reviews"
              >
                <AlertTriangle className="w-4 h-4 mr-3" />
                악성리뷰 관리
              </Button>
              <Button
                variant={activeSection === 'replies' ? 'secondary' : 'ghost'}
                onClick={() => setActiveSection('replies')}
                className="w-full justify-start text-white hover:bg-white/10 border-0"
                data-testid="nav-replies"
              >
                <MessageSquare className="w-4 h-4 mr-3" />
                답글 관리
              </Button>
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8 bg-white/5 backdrop-blur-sm">
          {/* Overview Section */}
          {activeSection === 'overview' && (
            <div>
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">관리자 대시보드</h1>
                <p className="text-white/80">리뷰쉴드 서비스 전체 현황</p>
              </div>

              <div className="grid md:grid-cols-4 gap-6 mb-8">
                <Card className="bg-white/10 backdrop-blur-sm border-white/20 shadow-xl">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white/70">총 고객수</p>
                        <p className="text-3xl font-bold text-white" data-testid="total-customers">{users.length}</p>
                      </div>
                      <Users className="w-8 h-8 text-blue-400" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/10 backdrop-blur-sm border-white/20 shadow-xl">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white/70">월 매출</p>
                        <p className="text-3xl font-bold text-white" data-testid="monthly-revenue">
                          {totalRevenue.toLocaleString()}원
                        </p>
                      </div>
                      <DollarSign className="w-8 h-8 text-green-400" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/10 backdrop-blur-sm border-white/20 shadow-xl">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white/70">처리된 악성리뷰</p>
                        <p className="text-3xl font-bold text-white" data-testid="processed-reviews">{processedReviews}</p>
                      </div>
                      <Shield className="w-8 h-8 text-red-400" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/10 backdrop-blur-sm border-white/20 shadow-xl">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-white/70">작성된 답글</p>
                        <p className="text-3xl font-bold text-white" data-testid="total-replies">{totalReplies}</p>
                      </div>
                      <MessageSquare className="w-8 h-8 text-purple-400" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activities */}
              <div className="grid md:grid-cols-2 gap-8">
                <Card className="bg-white/10 backdrop-blur-sm border-white/20 shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-white">최근 신규 고객</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {usersLoading ? (
                      <div className="flex justify-center py-4">
                        <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {users.slice(0, 3).map((user) => (
                          <div key={user.id} className="flex justify-between items-center py-2 border-b border-gray-200">
                            <div>
                              <p className="font-medium text-white" data-testid={`user-name-${user.id}`}>
                                {user.firstName || user.email}
                              </p>
                              <p className="text-sm text-white/70">
                                {user.subscriptionPlan || '구독 없음'}
                              </p>
                            </div>
                            <span className="text-sm text-white/70">
                              {user.createdAt && new Date(user.createdAt).toLocaleDateString('ko-KR')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-white/10 backdrop-blur-sm border-white/20 shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-white">긴급 처리 필요</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center py-2 border-b border-gray-200">
                        <div>
                          <p className="font-medium text-red-400">악성리뷰 신고 대기</p>
                          <p className="text-sm text-white/70">
                            {allMaliciousReviews.filter(r => r.status === 'pending').length}건
                          </p>
                        </div>
                        <Button 
                          size="sm"
                          onClick={() => setActiveSection('reviews')}
                          className="bg-red-500 hover:bg-red-600 text-white"
                          data-testid="button-process-reviews"
                        >
                          처리
                        </Button>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-200">
                        <div>
                          <p className="font-medium text-yellow-400">답글 작성 대기</p>
                          <p className="text-sm text-white/70">
                            {allReviewReplies.filter(r => r.status === 'pending').length}건
                          </p>
                        </div>
                        <Button 
                          size="sm"
                          onClick={() => setActiveSection('replies')}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white"
                          data-testid="button-process-replies"
                        >
                          작성
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Customers Section */}
          {activeSection === 'customers' && (
            <div>
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">고객 관리</h1>
                <p className="text-gray-600">전체 고객 목록 및 관리</p>
              </div>

              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>고객 목록</CardTitle>
                    <Button className="bg-primary text-white" data-testid="button-add-customer">
                      새 고객 추가
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {usersLoading ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">고객정보</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">구독상품</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">상태</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">가입일</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">작업</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {users.map((user) => (
                            <tr key={user.id}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                  <div className="text-sm font-medium text-gray-900" data-testid={`customer-name-${user.id}`}>
                                    {user.firstName || user.email}
                                  </div>
                                  <div className="text-sm text-gray-500">{user.email}</div>
                                  <div className="text-sm text-gray-500">{user.businessName}</div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <Badge className="bg-green-100 text-green-800">
                                  {user.subscriptionPlan || '구독 없음'}
                                </Badge>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {getStatusBadge(user.subscriptionStatus || 'inactive')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {user.createdAt && new Date(user.createdAt).toLocaleDateString('ko-KR')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 mr-3" data-testid={`button-edit-${user.id}`}>
                                  수정
                                </Button>
                                <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-800" data-testid={`button-delete-${user.id}`}>
                                  삭제
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Reviews Management Section */}
          {activeSection === 'reviews' && (
            <div>
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">악성리뷰 관리</h1>
                <p className="text-gray-600">AI가 감지한 악성리뷰 검토 및 처리</p>
              </div>

              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>처리 대기 악성리뷰</CardTitle>
                    <div className="flex space-x-2">
                      <Button className="bg-green-500 hover:bg-green-600 text-white" data-testid="button-approve-all">
                        일괄 승인
                      </Button>
                      <Button className="bg-red-500 hover:bg-red-600 text-white" data-testid="button-reject-all">
                        일괄 거절
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {reviewsLoading ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
                    </div>
                  ) : allMaliciousReviews.length === 0 ? (
                    <div className="text-center py-8 text-gray-500" data-testid="no-pending-reviews">
                      처리 대기 중인 악성리뷰가 없습니다.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {allMaliciousReviews.filter(review => review.status === 'pending').map((review) => (
                        <div key={review.id} className="border border-gray-200 rounded-lg p-6" data-testid={`admin-review-${review.id}`}>
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                              <div className="flex items-center mb-2">
                                <h4 className="font-bold text-gray-900" data-testid={`review-business-${review.id}`}>
                                  {review.businessName}
                                </h4>
                                <Badge className="ml-2 bg-red-100 text-red-800">
                                  AI 감지: {review.detectionScore}% 악성
                                </Badge>
                              </div>
                              <p className="text-gray-700 mb-2" data-testid={`review-content-admin-${review.id}`}>
                                "{review.reviewContent}"
                              </p>
                              <div className="text-sm text-gray-500">
                                작성자: {review.reviewAuthor} | 작성일: {review.createdAt && new Date(review.createdAt).toLocaleDateString('ko-KR')}
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-3">
                            <Button 
                              onClick={() => updateReviewStatusMutation.mutate({ id: review.id, status: 'reported' })}
                              className="bg-green-500 hover:bg-green-600 text-white"
                              data-testid={`button-report-${review.id}`}
                            >
                              <Flag className="w-4 h-4 mr-2" />
                              권리침해신고
                            </Button>
                            <Button 
                              onClick={() => updateReviewStatusMutation.mutate({ id: review.id, status: 'ignored' })}
                              variant="outline"
                              data-testid={`button-ignore-${review.id}`}
                            >
                              <X className="w-4 h-4 mr-2" />
                              무시
                            </Button>
                            <Button variant="outline" data-testid={`button-detail-${review.id}`}>
                              <Eye className="w-4 h-4 mr-2" />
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
          )}

          {/* Replies Management Section */}
          {activeSection === 'replies' && (
            <div>
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">답글 관리</h1>
                <p className="text-gray-600">고객 리뷰에 대한 답글 작성 및 관리</p>
              </div>

              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle>답글 작성 대기</CardTitle>
                    <Button className="bg-primary text-white" data-testid="button-new-reply">
                      새 답글 작성
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {repliesLoading ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
                    </div>
                  ) : allReviewReplies.filter(r => r.status === 'pending').length === 0 ? (
                    <div className="text-center py-8 text-gray-500" data-testid="no-pending-replies">
                      작성 대기 중인 답글이 없습니다.
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {allReviewReplies.filter(reply => reply.status === 'pending').map((reply) => (
                        <div key={reply.id} className="border border-gray-200 rounded-lg p-6" data-testid={`admin-reply-${reply.id}`}>
                          <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-bold text-gray-900" data-testid={`reply-business-${reply.id}`}>
                                {reply.businessName}
                              </h4>
                              <Badge className="bg-yellow-100 text-yellow-800">답글 대기</Badge>
                            </div>
                            <p className="text-gray-700 mb-2" data-testid={`original-review-admin-${reply.id}`}>
                              "{reply.originalReview}"
                            </p>
                            <div className="text-sm text-gray-500 mb-4">
                              작성자: {reply.reviewAuthor} | 평점: {'★'.repeat(reply.rating || 5)} | 
                              작성일: {reply.createdAt && new Date(reply.createdAt).toLocaleDateString('ko-KR')}
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">답글 작성</label>
                            <Textarea 
                              defaultValue={reply.replyContent}
                              rows={3}
                              placeholder="고객님의 소중한 리뷰에 대한 답글을 작성해주세요..."
                              data-testid={`textarea-reply-${reply.id}`}
                            />
                          </div>
                          <div className="flex space-x-3 mt-4">
                            <Button 
                              onClick={() => updateReplyStatusMutation.mutate({ id: reply.id, status: 'published' })}
                              className="bg-primary text-white hover:opacity-90"
                              data-testid={`button-publish-${reply.id}`}
                            >
                              <Send className="w-4 h-4 mr-2" />
                              답글 등록
                            </Button>
                            <Button variant="outline" data-testid={`button-save-draft-${reply.id}`}>
                              임시저장
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Payments Section */}
          {activeSection === 'payments' && (
            <div>
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">결제 관리</h1>
                <p className="text-gray-600">고객 결제 내역 및 구독 관리</p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>결제 내역</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">고객</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">상품</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">금액</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">결제일</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">상태</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {users.filter(user => user.subscriptionPlan).map((user) => (
                          <tr key={user.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900" data-testid={`payment-customer-${user.id}`}>
                                {user.firstName || user.email}
                              </div>
                              <div className="text-sm text-gray-500">{user.businessName}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {user.subscriptionPlan}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {user.subscriptionPlan === 'standard' ? '19,800원' : 
                               user.subscriptionPlan === 'premium' ? '29,800원' : '0원'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {user.createdAt && new Date(user.createdAt).toLocaleDateString('ko-KR')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {getStatusBadge(user.subscriptionStatus || 'inactive')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
