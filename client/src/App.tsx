import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import NaverSetup from "@/pages/naver-setup";
import AdminDashboard from "@/pages/admin-dashboard";
import Subscribe from "@/pages/subscribe";
import PaymentSuccess from "@/pages/payment-success";
import PaymentFail from "@/pages/payment-fail";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import MonitoringPage from "@/pages/monitoring";
import MaliciousReviewsPage from "@/pages/malicious-reviews";
import ReviewRepliesPage from "@/pages/review-replies";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <Switch>
      {/* 공개 페이지 - 인증 상태와 관계없이 접근 가능 */}
      <Route path="/" component={Landing} />
      <Route path="/auth" component={Login} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/payment-success" component={PaymentSuccess} />
      <Route path="/payment-fail" component={PaymentFail} />

      {/* 모든 사용자가 접근 가능한 페이지 (내부에서 인증 확인) */}
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/naver-setup" component={NaverSetup} />
      <Route path="/subscribe" component={Subscribe} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/monitoring" component={MonitoringPage} />
      <Route path="/malicious-reviews" component={MaliciousReviewsPage} />
      <Route path="/review-replies" component={ReviewRepliesPage} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;