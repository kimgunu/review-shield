import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Star, Shield, Clock, Users, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import PaymentPlans from "@/components/payment-plans";

export default function Landing() {
  const [, setLocation] = useLocation();
  const { user } = useAuth(); // This was in the original code, keeping it for context even though isAuthenticated is used in the new logic.
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const handleStartClick = () => {
    if (!isAuthenticated) {
      toast({
        title: "로그인이 필요합니다.",
        description: "서비스를 시작하려면 먼저 로그인해주세요.",
        variant: "destructive",
      });
      setLocation("/sign-in");
      return;
    }
    // 로그인이 되어 있으면 기본 플랜(무료 이벤트)으로 결제 화면 이동
    setLocation("/subscribe?plan=basic");
  };

  const handleButtonClick = (originalUrl: string) => {
    if (!user) {
      // 로그인하지 않은 경우 로그인 페이지로 리디렉션
      window.location.href = '/auth';
    } else {
      // 로그인한 경우 원본 URL로 이동
      window.location.href = originalUrl;
    }
  };


  useEffect(() => {
    // Add landing-page class to body
    document.body.classList.add('landing-page');

    // Header video detection script
    const header = document.querySelector('header');
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const videoHeight = window.innerHeight * 2.1; // 210vh

      if (header) {
        if (scrollY < videoHeight) {
          header.classList.add('on-video');
        } else {
          header.classList.remove('on-video');
        }
      }
    };

    // Image switching for light/dark theme
    const switchImages = () => {
      const images = document.querySelectorAll('img[data-src-light][data-src-dark]');
      images.forEach((img: any) => {
        const scrollY = window.scrollY;
        const videoHeight = window.innerHeight * 2.1;

        if (scrollY < videoHeight) {
          img.src = img.getAttribute('data-src-light');
        } else {
          img.src = img.getAttribute('data-src-dark');
        }
      });
    };

    const handleScrollWithImages = () => {
      handleScroll();
      switchImages();
    };

    window.addEventListener('scroll', handleScrollWithImages);
    handleScrollWithImages(); // Initial call

    // Smooth scroll for navigation
    const navLinks = document.querySelectorAll('nav a[href^="#"]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = (e.target as HTMLAnchorElement).getAttribute('href')?.substring(1);
        if (targetId) {
          const targetElement = document.getElementById(targetId);
          if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
          }
        }
      });
    });

    // Cleanup
    return () => {
      document.body.classList.remove('landing-page');
      window.removeEventListener('scroll', handleScrollWithImages);
    };
  }, []);

  return (
    <>
      <div className="video-container">
        <video autoPlay muted loop playsInline id="top-bg">
          <source src="/assets/top_bg.mp4" type="video/mp4" />
        </video>

        {/* 헤더 영역 */}
        <header>
          <div className="inner">
            <h1>
              <figure>
                <a href="#">
                  <img src="/assets/logo.png" data-src-light="/assets/logo-white.png" data-src-dark="/assets/logo-black.png"
                    alt="리뷰쉴드 REVIEWSHIELD" />
                </a>
              </figure>
            </h1>

            <nav>
              <ul>
                <li><a href="#area2">서비스 개요</a></li>
                <li><a href="#area3">핵심 서비스</a></li>
                <li><a href="#area4">서비스 가격</a></li>
                <li><a href="#area5">이벤트</a></li>
                <li>
                  <button onClick={() => window.location.href = '/auth'}>
                    {user ? '대시보드' : '로그인'}
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </header>

        <div className="area1">
          {/* 히어로 영역 */}
          <div className="hero">
            <h4>REVIEW SHIELD</h4>
            <h2>네이버 플레이스 내 가게 평판,<br />
              리뷰쉴드로 지킵니다.</h2>
            <p>누가, 언제, 악성리뷰를 달지 모르는 요즘.
              <br />단 한건의 악성 리뷰가 가게 평판을 무너뜨릴 수 있는 요즘.
              <br /> 리뷰쉴드로 평판을 지켜보세요
            </p>
            <div className="btn">
              <a href="#" onClick={(e) => {
                e.preventDefault();
                handleButtonClick("https://smartstore.naver.com/ddokk/products/12106403261");
              }}>
                시작하기
              </a>
            </div>
          </div>

          <div className="scl_btn">
            <img src="/assets/scroll.png" data-src-light="/assets/scroll-white.png" data-src-dark="/assets/scroll-black.png" alt="" />
          </div>
        </div>

        <div className="area2" id="area2">
          <figure>
            <img src="/assets/hate-review.png" alt="hate-review" />
          </figure>

          <h2>
            말도 안되는 악성리뷰 하나에<br />
            <span>떨어지는 평판</span>
          </h2>
        </div>
      </div>

      <div className="area3" id="area3">
        <div className="start-box">
          <h2>
            <span>리뷰쉴드로 한번에!</span><br />
            네이버 리뷰 모니터링, 삭제, 답글관리
          </h2>
          <div className="sbox s1">
            <figure><img src="/assets/sbox1.png" alt="SHIELD icon" /></figure>
            <h3><span>악성·허위리뷰</span> 알림</h3>
            <p>네이버 플레이스에 악성리뷰가 올라오면 사장님께 알려드립니다.</p>
            <b>영업일 기준 1일 이내 보고</b>
          </div>
          <div className="sbox s2">
            <figure><img src="/assets/sbox2.png" alt="trash can icon" /></figure>
            <h3><span>악성·허위리뷰</span> 제거</h3>
            <p>네이버 플레이스에 올라온 악성 리뷰를 '권리침해 신고'를 통해 삭제처리합니다.</p>
            <b>영업일 기준 1일 이내 조치</b>
          </div>
          <div className="sbox s3">
            <figure><img src="/assets/sbox3.png" alt="chat icon" /></figure>
            <h3>리뷰답글대행</h3>
            <p>네이버 플레이스에 올라온 모든 리뷰에 정성스럽고 전문적인 답글을 달아드립니다.</p>
            <b>영업일 기준 1일 이내 작성</b>
          </div>
        </div>

        <div className="box">
          <h3>SERVICE 1</h3>
          <h2>
            네이버 플레이스에 <span>악성·허위리뷰</span>가 달리면<br /><span>영업일 기준 1일 이내로 보고 </span>드립니다.
          </h2>
          <div className="r-box">
            영업일 기준 1일 이내 보고
          </div>
          <figure>
            <img src="/assets/a3_img2.png" alt="똑똑 레스토랑에 1건 악성리뷰가 작성되었습니다" />
          </figure>
        </div>

        <div className="box">
          <h3>SERVICE 2</h3>
          <h2>
            네이버 플레이스에 <span>악성·허위리뷰</span>가 달리면<br />영업일 기준 1일 이내로 보고<span>'권리침해신고'</span>를 통하여 <br />
            <span>삭제</span>해드립니다.
          </h2>
          <p>상대방이 이의제기를 하면 30일 후에 다시 리뷰가 노출될 수 있습니다. (약 5% 확률)</p>
          <div className="r-box">
            영업일 기준 1일 이내 조치
          </div>
          <figure>
            <img src="/assets/a3_img3.png"
              alt="본게시물은 정보통신망 이용촉진 및 정보보호 등에 관한 법률 제 44조 2항을 준수하기 위해 다른 이용자의 요청으로 임시 게시중단 되었습니다." />
          </figure>
        </div>

        <div className="box">
          <h3>SERVICE 3</h3>
          <h2>
            <span>네이버 플레이스 리뷰</span>에 답글 하나하나 달기<br />번거로우신 사장님들을 위한<span>답글 대행 서비스</span>
          </h2>
          <div className="r-box">
            영업일 기준 1일 이내 작성
          </div>
          <figure>
            <img src="/assets/a3_img4.png" alt="방문해 주셔서 감사합니다. 다음번에도 맛있는 커피로 준비하겠습니다." />
          </figure>
        </div>
      </div>

      <div className="area4" id="area4">
        <div className="text-b">
          <h4>SERVICE PLAN</h4>
          <h2>한달 커피값으로<br />
            <span>가게평판 지키세요</span>
          </h2>
          <p>리뷰쉴드 네이버 리뷰 대행 올인원 서비스</p>
        </div>

        <div className="package">
          <div className="top-t">
            <div className="line"></div>
            <h2>패키지 상품</h2>
            <div className="line"></div>
          </div>

          <div className="item1">
            <div className="top">
              <div className="bedge">LITE</div>
              <ul>
                <li>소규모 매장·자영업자에게 적합</li>
                <li>위기 상황을 빠르게 인지 가능</li>
              </ul>
            </div>
            <div className="middle">
              <div className="left">
                <h2>네이버 악성 리뷰 모니터링</h2>
                <p>"필요 최소한의 평판 보호" <br />
                  네이버 플레이스 리뷰를 매일 모니터링하여,<br />
                  악성·허위 리뷰가 달리면 <b>영업일 기준 1일 이내</b>에 알려드립니다.</p>
                <p>최대 2개 업장까지 무료</p>
              </div>
              <div className="right">
                <div className="price">
                  {/* 정가(회색, 취소선) */}
                  <div className="price__was" aria-label="정가 월 5,500원">
                    <span className="unit">월</span>
                    <span className="amount">5,500</span>
                    <span className="unit">원</span>
                  </div>
                  {/* 이벤트가(굵게/큰 숫자) */}
                  <div className="price__now">이벤트 가 월 <span className="now-amount">0</span>원</div>
                </div>
              </div>
            </div>
            <div className="bottom">
              <h3 className="arrow"><img src="/assets/arrow.png" alt="arrow" /></h3>
              <div className="bedge">
                <a href="#" onClick={(e) => {
                  e.preventDefault();
                  if (!isAuthenticated) {
                    toast({
                      title: "로그인이 필요합니다.",
                      description: "결제를 진행하려면 먼저 로그인해주세요.",
                      variant: "destructive",
                    });
                    setLocation("/sign-in");
                    return;
                  }
                  setLocation("/subscribe?plan=basic");
                }}>결제하기</a>
              </div>
            </div>
          </div>

          <div className="item2">
            <div className="top">
              <div className="bedge">PRO</div>
              <ul>
                <li>불필요한 시간·노력 절감</li>
                <li>리뷰 삭제까지 원스톱 처리</li>
              </ul>
            </div>
            <div className="middle">
              <div className="left">
                <h2>네이버 악성 리뷰 모니터링 + 악성리뷰제거</h2>
                <p>"악성리뷰 완전 대응" <br />
                  모니터링은 물론, 악성·허위 리뷰에 대해<br />
                  <b>'권리침해신고'를 무제한으로 대행</b>합니다.
                </p>
                <p>&nbsp;</p>
              </div>
              <div className="right">
                <h3></h3>
                <h3> 월 <span>19,800</span>원</h3>
              </div>
            </div>
            <div className="bottom">
              <h3 className="arrow"><img src="/assets/arrow.png" alt="arrow" /></h3>
              <div className="bedge">
                <a href="#" onClick={(e) => {
                  e.preventDefault();
                  if (!isAuthenticated) {
                    toast({
                      title: "로그인이 필요합니다.",
                      description: "결제를 진행하려면 먼저 로그인해주세요.",
                      variant: "destructive",
                    });
                    setLocation("/sign-in");
                    return;
                  }
                  setLocation("/subscribe?plan=standard");
                }}>결제하기</a>
              </div>
            </div>
          </div>

          <div className="item3">
            <div className="top">
              <div className="bedge">MAX</div>
              <ul>
                <li>리뷰 관리 전 과정 아웃소싱</li>
                <li>신뢰도와 평판을 동시 강화</li>
              </ul>
            </div>
            <div className="middle">
              <div className="left">
                <h2>네이버 악성 리뷰 모니터링 + 악성리뷰제거<br />+ 답글대행</h2>
                <p>"완전한 평판 관리 솔루션" <br />
                  <b>모니터링</b>과<b>신고 무제한</b>에 더해<br />
                  모든 리뷰에<b>전문적인 답글을 대행</b> 작성합니다.
                </p>
                <p>&nbsp;</p>
              </div>
              <div className="right">
                <h3></h3>
                <h3> 월 <span>29,800</span>원</h3>
              </div>
            </div>
            <div className="bottom">
              <h3 className="arrow"><img src="/assets/arrow.png" alt="arrow" /></h3>
              <div className="bedge">
                <a href="#" onClick={(e) => {
                  e.preventDefault();
                  if (!isAuthenticated) {
                    toast({
                      title: "로그인이 필요합니다.",
                      description: "결제를 진행하려면 먼저 로그인해주세요.",
                      variant: "destructive",
                    });
                    setLocation("/sign-in");
                    return;
                  }
                  setLocation("/subscribe?plan=premium");
                }}>결제하기</a>
              </div>
            </div>
          </div>
        </div>

        <div className="plus">
          <div className="top-t">
            <div className="line"></div>
            <h2>추가 상품</h2>
            <div className="line"></div>
          </div>

          <div className="item4">
            <div className="top">
              <div className="bedge">ONE SHOT</div>
              <ul>
                <li>구독이 부담스러운 소규모 업장</li>
                <li>긴급한 리뷰 대응에 적합</li>
              </ul>
            </div>
            <div className="middle">
              <div className="left">
                <h2>악성리뷰 제거 1건</h2>
                <p>"급할 때 한번만" <br />
                  구독 없이도 <b>악성·허위 리뷰 1건</b>에 대해<br />
                  <b>'권리침해신고'를 대행</b>합니다.
                </p>
                <p>5%미만의 확률로 상대방에서 이의 제기 시 30일 이후 다시 노출될 수 있습니다.</p>
              </div>
              <div className="right">
                <h3></h3>
                <h3> 1회 <span>9,900</span>원</h3>
              </div>
            </div>
            <div className="bottom">
              <h3 className="arrow"><img src="/assets/arrow.png" alt="arrow" /></h3>
              <div className="bedge">
                <a href="#" onClick={(e) => {
                  e.preventDefault();
                  if (!isAuthenticated) {
                    toast({
                      title: "로그인이 필요합니다.",
                      description: "결제를 진행하려면 먼저 로그인해주세요.",
                      variant: "destructive",
                    });
                    setLocation("/sign-in");
                    return;
                  }
                  setLocation("/subscribe?plan=single");
                }}>결제하기</a>
              </div>
            </div>
          </div>

          <div className="item5">
            <div className="top">
              <div className="bedge">EXTRA</div>
              <ul>
                <li>매번 대행 수수료가 부담되는 분</li>
                <li>신고만 확실하게 처리하고 싶은 분</li>
              </ul>
            </div>
            <div className="middle">
              <div className="left">
                <h2>악성리뷰 권리침해 신고 가이드 전자책</h2>
                <p>"나 혼자서 악성리뷰 대응" <br />
                  악성리뷰에 권리침해신고를 직접하실 수 있도록 안내하는<br />
                  <b>PDF파일 형식의 전자책</b>입니다.
                </p>
                <p>&nbsp;</p>
              </div>
              <div className="right">
                <h3></h3>
                <h3><span>220,000</span>원</h3>
              </div>
            </div>
            <div className="bottom">
              <h3 className="arrow"><img src="/assets/arrow.png" alt="arrow" /></h3>
              <div className="bedge">
                <a href="#" onClick={(e) => {
                  e.preventDefault();
                  if (!isAuthenticated) {
                    toast({
                      title: "로그인이 필요합니다.",
                      description: "결제를 진행하려면 먼저 로그인해주세요.",
                      variant: "destructive",
                    });
                    setLocation("/sign-in");
                    return;
                  }
                  setLocation("/subscribe?plan=guide");
                }}>결제하기</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="video-container_b">
        <video autoPlay muted loop playsInline id="bottom-bg">
          <source src="/assets/bottom_bg.mp4" />
        </video>

        <div className="area5" id="area5">
          <div className="title">
            <h4>EVENT</h4>
            <h2>🎉 첫 달 무료 이벤트! 🎉</h2>
            <h3>지금 가입하면 첫 달은 완전 무료!</h3>
          </div>

          <div className="bbox">
            <figure>
              <img src="/assets/bottom-contents.png" alt="이벤트 내용" />
            </figure>
          </div>

          <div className="btn">
            <a href="#" onClick={(e) => {
              e.preventDefault();
              handleButtonClick("https://smartstore.naver.com/ddokk/products/12106403261");
            }}>
              지금 시작하기
            </a>
          </div>
        </div>
      </div>

      <div className="footer">
        <p>상호명 : 똑똑마케팅 &nbsp;&nbsp;|&nbsp;&nbsp; 사업자등록번호 : 118-57-00116</p>
        <p>주소 : 대구광역시 중구 동덕로 72-2 2층 &nbsp;&nbsp;|&nbsp;&nbsp; 통신판매신고번호 : 제 2023-대구중구-0900 호</p>
        <p>Copyright © 2017 ~ 2025 <strong>똑똑마케팅</strong>. All rights reserved.</p>
      </div>
    </>
  );
}