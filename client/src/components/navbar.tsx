import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const { isAuthenticated } = useAuth();

  return (
    <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="text-2xl font-bold text-primary" data-testid="logo">REVIEW SHIELD</div>
          </div>
          <div className="hidden md:flex items-center space-x-6">
            <a href="#hero" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-home">홈</a>
            <a href="#services" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-services">서비스</a>
            <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="nav-pricing">요금제</a>
          </div>
          <div className="flex items-center space-x-4">
            {!isAuthenticated ? (
              <>
                <Button 
                  variant="ghost" 
                  onClick={() => window.location.href = '/login'}
                  data-testid="button-login"
                >
                  로그인
                </Button>
                <Button 
                  className="gradient-bg text-white hover:opacity-90"
                  onClick={() => window.location.href = '/signup'}
                  data-testid="button-signup"
                >
                  회원가입
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="ghost"
                  onClick={() => window.location.href = '/dashboard'}
                  data-testid="button-dashboard"
                >
                  대시보드
                </Button>
                <Button 
                  variant="ghost"
                  onClick={() => window.location.href = '/admin'}
                  data-testid="button-admin"
                >
                  관리자
                </Button>
                <Button 
                  variant="ghost"
                  onClick={() => window.location.href = '/api/logout'}
                  data-testid="button-logout"
                >
                  로그아웃
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
