import { useAuth } from '@/hooks/useAuth';
import { Link } from 'wouter';
import { useEffect, useState } from 'react';

export default function Landing() {
  const { isAuthenticated, user } = useAuth();
  const [currentSection, setCurrentSection] = useState('area1');

  useEffect(() => {
    // Add landing page class to body
    document.body.classList.add('landing-page');
    
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const header = document.querySelector('header');
      
      if (scrollPosition > 100) {
        header?.classList.add('scrolled');
      } else {
        header?.classList.remove('scrolled');
      }
    };

    window.addEventListener('scroll', handleScroll);
    
    return () => {
      document.body.classList.remove('landing-page');
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Video Container Top */}
      <div className="video-container">
        <video autoPlay muted loop playsInline id="top-bg" className="top-bg-video">
          <source src="/assets/top_bg.mp4" type="video/mp4" />
        </video>

        {/* Header */}
        <header>
          <div className="inner">
            <h1>
              <figure>
                <Link href="/">
                  <img 
                    src="/assets/logo-white.png" 
                    alt="REVIEW SHIELD"
                  />
                </Link>
              </figure>
            </h1>
            
            <nav>
              <ul>
                <li><a href="#area3" onClick={(e) => { e.preventDefault(); scrollToSection('area3'); }}>서비스</a></li>
                <li><a href="#area4" onClick={(e) => { e.preventDefault(); scrollToSection('area4'); }}>요금제</a></li>
                {isAuthenticated ? (
                  <>
                    <li><Link href="/dashboard">대시보드</Link></li>
                    <li><Link href="/account">{user?.email}</Link></li>
                  </>
                ) : (
                  <>
                    <li><Link href="/login">로그인</Link></li>
                    <li><Link href="/signup">회원가입</Link></li>
                  </>
                )}
              </ul>
            </nav>
          </div>
        </header>

        {/* Area 1 */}
        <div className="area1" id="area1">
          <div className="hero">
            <h4>네이버 플레이스 내 가게 평판, 리뷰쉴드로 지킵니다.</h4>
            <h2>누가, 언제, <span>악성리뷰</span>를 달지 모르는 요즘.</h2>
            <p>
              단 한건의 악성 리뷰가 가게 평판을 무너뜨릴 수 있는 요즘.<br />
              리뷰쉴드로 평판을 지켜보세요
            </p>
            <div className="btn">
              <Link href={isAuthenticated ? "/dashboard" : "https://smartstore.naver.com/ddokk/products/12106403261"} target={isAuthenticated ? "_self" : "_blank"}>
                시작하기
              </Link>
            </div>
          </div>
        </div>

        {/* Area 2 */}
        <div className="area2" id="area2">
          <figure>
            <img src="/assets/hate-review.png" alt="hate-review" />
          </figure>
          <h2>
            <span>말도 안되는 악성리뷰 하나에</span><br />
            떨어지는 평판
          </h2>
        </div>
      </div>

      {/* Scroll Button */}
      <div className="scl_btn" onClick={() => scrollToSection('area3')}>
        <img src="/assets/scroll-black.png" alt="스크롤" />
      </div>

      {/* Area 3 */}
      <div className="area3" id="area3">
        <div className="start-box">
          <h2>
            <span>리뷰쉴드로 한번에!</span><br />
            네이버 리뷰 모니터링, 삭제, 답글관리
          </h2>

          <div>
            <div className="sbox">
              <figure>
                <img src="/assets/sbox1.png" alt="알림" />
              </figure>
              <h3><span>악성·허위</span>리뷰 알림</h3>
              <p>
                네이버 플레이스에<br />
                악성리뷰가 올라오면<br />
                사장님께 알려드립니다.
              </p>
              <b>영업일 기준 1일 이내 보고</b>
            </div>

            <div className="sbox">
              <figure>
                <img src="/assets/sbox2.png" alt="제거" />
              </figure>
              <h3><span>악성·허위</span>리뷰 제거</h3>
              <p>
                네이버 플레이스에 올라온<br />
                악성 리뷰를 '권리침해 신고'를 통해<br />
                삭제처리합니다.
              </p>
              <b>영업일 기준 1일 이내 조치</b>
            </div>

            <div className="sbox">
              <figure>
                <img src="/assets/sbox3.png" alt="리뷰답글대행" />
              </figure>
              <h3>리뷰답글<span>대행</span></h3>
              <p>
                네이버 플레이스에 올라온<br />
                모든 리뷰에 정성스럽고 전문적인 답글을<br />
                달아드립니다.
              </p>
              <b>영업일 기준 1일 이내 작성</b>
            </div>
          </div>

          <div className="box">
            <h3>SERVICE 1</h3>
            <h2>
              네이버 플레이스에 <span>악성·허위리뷰</span>가 달리면<br />
              <span>영업일 기준 1일 이내</span>로 보고 드립니다.
            </h2>
            <div className="r-box">영업일 기준 1일 이내 보고</div>
            <figure>
              <img src="/assets/a3_img2.png" alt="악성리뷰 알림" />
            </figure>
            <p>똑똑 레스토랑에 1건 악성리뷰가 작성되었습니다</p>
          </div>

          <div className="box">
            <h3>SERVICE 2</h3>
            <h2>
              네이버 플레이스에 <span>악성·허위리뷰</span>가 달리면<br />
              <span>영업일 기준 1일 이내</span>로 보고<br />
              <span>'권리침해신고'</span>를 통하여<br />
              <span>삭제</span>해드립니다.
            </h2>
            <div className="r-box">영업일 기준 1일 이내 조치</div>
            <figure>
              <img src="/assets/a3_img3.png" alt="권리침해신고" />
            </figure>
            <p>상대방이 이의제기를 하면 30일 후에 다시 리뷰가 노출될 수 있습니다. (약 5% 확률)</p>
          </div>

          <div className="box">
            <h3>SERVICE 3</h3>
            <h2>
              네이버 플레이스 리뷰에 답글 하나하나 달기<br />
              번거로우신 사장님들을 위한<br />
              <span>답글 대행</span> 서비스
            </h2>
            <div className="r-box">영업일 기준 1일 이내 작성</div>
            <figure>
              <img src="/assets/a3_img4.png" alt="답글 대행" />
            </figure>
            <p>방문해 주셔서 감사합니다. 다음번에도 맛있는 커피로 준비하겠습니다.</p>
          </div>
        </div>
      </div>

      {/* Area 4 */}
      <div className="area4" id="area4">
        <div className="text-b">
          <h4>SERVICE PLAN</h4>
          <h2>
            <span>한달 커피값으로</span><br />
            가게평판 지키세요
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
              <div className="bedge">베이직</div>
              <ul>
                <li>네이버 악성 리뷰 모니터링</li>
              </ul>
            </div>
            <div className="middle">
              <div className="left">
                <h2>"필요 최소한의 평판 보호"</h2>
                <p>
                  네이버 플레이스 리뷰를 매일 모니터링하여,<br />
                  악성·허위 리뷰가 달리면 <strong>영업일 기준 1일 이내</strong>에 알려드립니다.<br />
                  최대 2개 업장까지 무료
                </p>
              </div>
              <div className="right">
                <h3>
                  <img src="/assets/price-bg.png" alt="이벤트 가격" />
                </h3>
                <h3>월<span>5,500</span>원<br />이벤트 가격 월 <span>0</span>원</h3>
              </div>
            </div>
            <div className="bottom">
              <div></div>
              <div className="bedge">
                <Link href="https://smartstore.naver.com/ddokk/products/12106403261" target="_blank">
                  영업일 기준 1일 이내 보고
                </Link>
              </div>
            </div>
          </div>

          <div className="item2">
            <div className="top">
              <div className="bedge">스탠다드</div>
              <ul>
                <li>네이버 악성 리뷰 모니터링 + 악성리뷰제거</li>
              </ul>
            </div>
            <div className="middle">
              <div className="left">
                <h2>"악성리뷰 완전 대응"</h2>
                <p>
                  모니터링은 물론, 악성·허위 리뷰에 대해<br />
                  <strong>'권리침해신고'를 무제한으로 대행</strong>합니다.
                </p>
              </div>
              <div className="right">
                <h3>월</h3>
                <span>19,800</span>원
              </div>
            </div>
            <div className="bottom">
              <div></div>
              <div className="bedge">
                <Link href="https://smartstore.naver.com/ddokk/products/12106403261" target="_blank">
                  영업일 기준 1일 이내 조치
                </Link>
              </div>
            </div>
          </div>

          <div className="item3">
            <div className="top">
              <div className="bedge">프리미엄</div>
              <ul>
                <li>네이버 악성 리뷰 모니터링 + 악성리뷰제거 + 답글대행</li>
              </ul>
            </div>
            <div className="middle">
              <div className="left">
                <h2>"완전한 평판 관리 솔루션"</h2>
                <p>
                  <strong>모니터링</strong>과 <strong>신고 무제한</strong>에 더해<br />
                  모든 리뷰에 <strong>전문적인 답글을 대행</strong> 작성합니다.
                </p>
              </div>
              <div className="right">
                <h3>월</h3>
                <span>29,800</span>원
              </div>
            </div>
            <div className="bottom">
              <div></div>
              <div className="bedge">
                <Link href="https://smartstore.naver.com/ddokk/products/12106403261" target="_blank">
                  영업일 기준 1일 이내 작성
                </Link>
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
              <div className="bedge">원샷</div>
              <ul>
                <li>악성리뷰 제거 1건</li>
              </ul>
            </div>
            <div className="middle">
              <div className="left">
                <h2>"급할 때 한번만"</h2>
                <p>
                  구독 없이도 <strong>악성·허위 리뷰 1건</strong>에 대해<br />
                  <strong>'권리침해신고'를 대행</strong>합니다.<br />
                  5%미만의 확률로 상대방에서 이의 제기 시 30일 이후 다시 노출될 수 있습니다.
                </p>
              </div>
              <div className="right">
                <h3>1회</h3>
                <span>9,900</span>원
              </div>
            </div>
            <div className="bottom">
              <div></div>
              <div className="bedge">
                <Link href="https://smartstore.naver.com/ddokk/products/12106403261" target="_blank">
                  영업일 기준 1일 이내 조치
                </Link>
              </div>
            </div>
          </div>

          <div className="item5">
            <div className="top">
              <div className="bedge">전자책</div>
              <ul>
                <li>악성리뷰 권리침해 신고 가이드 전자책</li>
              </ul>
            </div>
            <div className="middle">
              <div className="left">
                <h2>"나 혼자서 악성리뷰 대응"</h2>
                <p>
                  악성리뷰에 권리침해신고를 직접하실 수 있도록 안내하는<br />
                  <strong>PDF파일 형식의 전자책</strong>입니다.
                </p>
              </div>
              <div className="right">
                <span>2,200</span>원
              </div>
            </div>
            <div className="bottom">
              <div></div>
              <div className="bedge">
                <Link href="https://smartstore.naver.com/ddokk/products/12106403261" target="_blank">
                  바로구매
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Container Bottom */}
      <div className="video-container_b">
        <video autoPlay muted loop playsInline className="bottom-bg-video">
          <source src="/assets/bottom_bg.mp4" type="video/mp4" />
        </video>

        <div className="area5" id="area5">
          <div className="title">
            <h4>SERVICE RUNCHING EVENT</h4>
            <h2>리뷰쉴드<br />서비스 런칭 이벤트</h2>
            <h3>2025년 12월 31일 까지</h3>
          </div>

          <div className="bbox">
            <figure>
              <img src="/assets/bottom-contents.png" alt="LITE 5,500원에서 0원" />
            </figure>
          </div>

          <div className="btn">
            <Link href={isAuthenticated ? "/dashboard" : "https://smartstore.naver.com/ddokk/products/12106403261"} target={isAuthenticated ? "_self" : "_blank"}>
              시작하기
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}