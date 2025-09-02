import { useAuth } from '@/hooks/useAuth';
import { Link } from 'wouter';
import { useEffect, useState } from 'react';

export default function Landing() {
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    // Add a class to body for landing page specific styles
    document.body.classList.add('landing-page');
    
    // Handle scroll effects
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
    <div style={{ 
      margin: 0, 
      padding: 0, 
      minHeight: '100vh',
      fontFamily: '"Paperlogy-Regular", sans-serif'
    }}>
      {/* Video Container Top */}
      <div style={{
        position: 'relative',
        width: '100%',
        height: '210vh',
        overflow: 'hidden'
      }}>
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 50%',
            background: '#000',
            zIndex: -1
          }}
        >
          <source src="/assets/top_bg.mp4" type="video/mp4" />
        </video>

        {/* Header */}
        <header style={{
          position: 'fixed',
          top: 0,
          width: '100%',
          height: '90px',
          background: 'rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(126, 126, 126, 0.5)',
          zIndex: 999999,
          transition: 'background-color 0.2s ease'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '1280px',
            height: '100%',
            margin: 'auto',
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <h1>
              <figure>
                <Link href="/">
                  <img 
                    src="/assets/logo-white.png" 
                    alt="Review Shield Logo"
                    style={{ height: '40px', width: 'auto' }}
                  />
                </Link>
              </figure>
            </h1>
            
            <nav>
              <ul style={{
                display: 'flex',
                gap: 'clamp(16px, 3.2vw, 32px)',
                alignItems: 'center',
                listStyle: 'none',
                margin: 0,
                padding: 0
              }}>
                <li>
                  <button 
                    onClick={() => scrollToSection('area3')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#fff',
                      fontSize: '18px',
                      cursor: 'pointer',
                      fontFamily: '"Paperlogy-Regular", sans-serif'
                    }}
                  >
                    서비스
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => scrollToSection('area4')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#fff',
                      fontSize: '18px',
                      cursor: 'pointer',
                      fontFamily: '"Paperlogy-Regular", sans-serif'
                    }}
                  >
                    요금제
                  </button>
                </li>
                {isAuthenticated ? (
                  <>
                    <li>
                      <Link href="/dashboard" style={{
                        color: '#fff',
                        textDecoration: 'none',
                        fontSize: '18px'
                      }}>
                        대시보드
                      </Link>
                    </li>
                    <li>
                      <Link href="/account" style={{
                        color: '#fff',
                        textDecoration: 'none',
                        fontSize: '18px'
                      }}>
                        {user?.email}
                      </Link>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link href="/login" style={{
                        color: '#fff',
                        textDecoration: 'none',
                        fontSize: '18px'
                      }}>
                        로그인
                      </Link>
                    </li>
                    <li>
                      <Link href="/signup" style={{
                        color: '#fff',
                        textDecoration: 'none',
                        fontSize: '18px'
                      }}>
                        회원가입
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </nav>
          </div>
        </header>

        {/* Area 1 - Hero Section */}
        <div id="area1" style={{
          width: '100%',
          height: '100vh'
        }}>
          <div style={{
            width: 'min(1200px, 92vw)',
            margin: 'auto',
            color: '#fff',
            textAlign: 'center',
            paddingTop: 'clamp(200px, 30vh, 560px)'
          }}>
            <h4 style={{
              fontFamily: '"Paperlogy-Regular", sans-serif',
              fontSize: 'clamp(14px, 2.4vw, 20px)',
              fontWeight: 300,
              color: 'rgba(255, 255, 255, 0.5)',
              margin: 0
            }}>
              네이버 플레이스에 악성 리뷰가 올라오면 사장님께 알려드립니다.
            </h4>

            <h2 style={{
              fontFamily: '"Paperlogy-ExtraBold", sans-serif',
              fontSize: 'clamp(28px, 6vw, 64px)',
              fontWeight: 800,
              margin: '32px 0',
              lineHeight: 1.25
            }}>
              <span style={{ color: '#6366FF' }}>악성·허위 리뷰</span> 알림
            </h2>

            <p style={{
              fontFamily: '"Paperlogy-Regular", sans-serif',
              fontSize: 'clamp(14px, 2.6vw, 16px)',
              fontWeight: 200,
              lineHeight: 1.6,
              margin: 0
            }}>
              네이버 플레이스에 악성 리뷰가 올라오면 사장님께 알려드립니다.
            </p>

            <div style={{
              margin: '32px auto 0',
              width: '215px',
              height: '60px',
              borderRadius: '30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #66B5FF 0%, #6366FF 100%)'
            }}>
              <Link href={isAuthenticated ? "/dashboard" : "/signup"} style={{
                display: 'block',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '18px',
                textDecoration: 'none',
                fontFamily: '"Paperlogy-Bold", sans-serif'
              }}>
                {isAuthenticated ? '대시보드' : '영업일 기준 1일 이내 보고'}
              </Link>
            </div>
          </div>
        </div>

        {/* Area 2 - Features */}
        <div id="area2" style={{
          width: '100%',
          color: '#fff',
          textAlign: 'center',
          paddingTop: 'clamp(100px, 14vh, 200px)',
          minHeight: 'calc(100vh - 90px - clamp(120px, 14vh, 230px))',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 'clamp(16px, 2.4vh, 24px)'
        }}>
          <figure style={{
            margin: '0 0 12px',
            width: 'min(720px, 90vw)'
          }}>
            <img src="/assets/hate-review.png" alt="악성 리뷰" style={{ width: '100%', height: 'auto' }} />
          </figure>

          <h2 style={{
            fontFamily: '"Paperlogy-ExtraBold", sans-serif',
            fontSize: 'clamp(24px, 6vw, 64px)',
            marginTop: 'clamp(8px, 2vh, 20px)',
            margin: 0
          }}>
            <span style={{ fontFamily: '"Paperlogy-Regular", sans-serif', fontWeight: 400 }}>
              네이버 플레이스에 올라온
            </span><br />
            <span style={{ color: '#6366FF' }}>악성 리뷰를 찾아내 보고</span>
          </h2>
        </div>
      </div>

      {/* Scroll Button */}
      <div 
        onClick={() => scrollToSection('area3')}
        style={{
          position: 'fixed',
          left: '50%',
          transform: 'translateX(-50%)',
          bottom: '20px',
          zIndex: 100,
          cursor: 'pointer'
        }}
      >
        <img src="/assets/scroll.png" alt="스크롤" style={{ width: '50px', height: '50px' }} />
      </div>

      {/* Area 3 - Services */}
      <div id="area3" style={{
        width: '100%',
        overflow: 'hidden',
        textAlign: 'center',
        marginBottom: '100px',
        background: 'white',
        color: '#333',
        padding: '100px 0'
      }}>
        <div style={{
          width: '100%',
          maxWidth: '1280px',
          margin: 'auto',
          padding: '0 20px'
        }}>
          <h2 style={{
            fontFamily: '"Paperlogy-ExtraBold", sans-serif',
            fontSize: 'clamp(24px, 5.6vw, 64px)',
            marginBottom: '80px'
          }}>
            <span style={{ fontFamily: '"Paperlogy-Regular", sans-serif', fontWeight: 400 }}>
              리뷰쉴드와 함께
            </span><br />
            <span style={{ color: '#6366FF' }}>시작</span>하기
          </h2>

          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '40px',
            margin: '80px 0',
            flexWrap: 'wrap'
          }}>
            <div style={{
              width: '300px',
              textAlign: 'center',
              padding: '40px 20px'
            }}>
              <figure style={{
                width: '80px',
                height: '80px',
                margin: 'auto',
                marginBottom: '20px'
              }}>
                <img src="/assets/sbox1.png" alt="알림" style={{ width: '100%', height: '100%' }} />
              </figure>
              <h3 style={{
                fontFamily: '"Paperlogy-Bold", sans-serif',
                fontSize: '24px',
                marginBottom: '16px'
              }}>
                <span style={{ color: '#6366FF' }}>악성·허위 리뷰</span> 알림
              </h3>
              <p style={{
                fontFamily: '"Paperlogy-Regular", sans-serif',
                fontSize: '16px',
                lineHeight: 1.6,
                marginBottom: '16px'
              }}>
                네이버 플레이스에 악성 리뷰가 올라오면 사장님께 알려드립니다.
              </p>
              <b style={{
                fontFamily: '"Paperlogy-Bold", sans-serif',
                color: '#6366FF',
                fontSize: '14px'
              }}>
                영업일 기준 1일 이내 보고
              </b>
            </div>

            <div style={{
              width: '300px',
              textAlign: 'center',
              padding: '40px 20px'
            }}>
              <figure style={{
                width: '80px',
                height: '80px',
                margin: 'auto',
                marginBottom: '20px'
              }}>
                <img src="/assets/sbox2.png" alt="제거" style={{ width: '100%', height: '100%' }} />
              </figure>
              <h3 style={{
                fontFamily: '"Paperlogy-Bold", sans-serif',
                fontSize: '24px',
                marginBottom: '16px'
              }}>
                <span style={{ color: '#6366FF' }}>악성·허위 리뷰</span> 제거
              </h3>
              <p style={{
                fontFamily: '"Paperlogy-Regular", sans-serif',
                fontSize: '16px',
                lineHeight: 1.6,
                marginBottom: '16px'
              }}>
                네이버 플레이스에 올라온 악성 리뷰를 관리 참해 신고를 통해 삭제처리 합니다.
              </p>
              <b style={{
                fontFamily: '"Paperlogy-Bold", sans-serif',
                color: '#6366FF',
                fontSize: '14px'
              }}>
                영업일 기준 1일 이내 조치
              </b>
            </div>

            <div style={{
              width: '300px',
              textAlign: 'center',
              padding: '40px 20px'
            }}>
              <figure style={{
                width: '80px',
                height: '80px',
                margin: 'auto',
                marginBottom: '20px'
              }}>
                <img src="/assets/sbox3.png" alt="리뷰 답글 대행" style={{ width: '100%', height: '100%' }} />
              </figure>
              <h3 style={{
                fontFamily: '"Paperlogy-Bold", sans-serif',
                fontSize: '24px',
                marginBottom: '16px'
              }}>
                리뷰 답글 <span style={{ color: '#6366FF' }}>대행</span>
              </h3>
              <p style={{
                fontFamily: '"Paperlogy-Regular", sans-serif',
                fontSize: '16px',
                lineHeight: 1.6,
                marginBottom: '16px'
              }}>
                네이버 플레이스에 올라온 모든 리뷰에 정성스럽고 꼼틈히 답글을 달아 드립니다.
              </p>
              <b style={{
                fontFamily: '"Paperlogy-Bold", sans-serif',
                color: '#6366FF',
                fontSize: '14px'
              }}>
                창점
              </b>
            </div>
          </div>
        </div>
      </div>

      {/* Area 4 - Pricing */}
      <div id="area4" style={{
        width: '100%',
        margin: '100px auto',
        background: 'white',
        color: '#333',
        padding: '100px 0'
      }}>
        <div style={{
          width: '100%',
          maxWidth: '1280px',
          margin: 'auto',
          textAlign: 'center',
          padding: '0 20px'
        }}>
          <h4 style={{
            fontFamily: '"Paperlogy-Regular", sans-serif',
            fontWeight: 400,
            fontSize: 'clamp(14px, 3.2vw, 20px)'
          }}>
            리뷰쉴드 요금제
          </h4>

          <h2 style={{
            fontFamily: '"Paperlogy-ExtraBold", sans-serif',
            fontSize: 'clamp(24px, 6.2vw, 64px)',
            margin: '32px 0'
          }}>
            <span style={{ fontFamily: '"Paperlogy-Regular", sans-serif', fontWeight: 400 }}>
              나에게 맞는
            </span><br />
            <span style={{ color: '#6366FF' }}>요금제</span>를 선택하세요
          </h2>

          <p style={{
            fontFamily: '"Paperlogy-Regular", sans-serif',
            fontSize: 'clamp(14px, 3.6vw, 24px)'
          }}>
            모든 요금제 VAT 별도
          </p>
        </div>

        {/* Pricing Cards would go here - simplified for now */}
        <div style={{
          maxWidth: '930px',
          margin: '50px auto',
          padding: '0 20px'
        }}>
          <div style={{
            background: '#F0F8FF',
            borderRadius: '20px',
            border: '1px solid #eee',
            boxShadow: '4px 4px 10px rgba(0, 0, 0, 0.2)',
            padding: '32px',
            margin: '24px auto'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '24px',
              flexWrap: 'wrap'
            }}>
              <div style={{
                borderRadius: '25px',
                boxShadow: '4px 4px 10px rgba(0, 0, 0, 0.2)',
                border: '1px solid #fff',
                color: '#fff',
                fontFamily: '"Paperlogy-Bold", sans-serif',
                textAlign: 'center',
                minWidth: '120px',
                padding: '8px 16px',
                background: 'linear-gradient(135deg, #66B5FF 0%, #AFD8FF 100%)'
              }}>
                베이직
              </div>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto',
              alignItems: 'end',
              gap: '32px',
              margin: '24px 0'
            }}>
              <div>
                <h2 style={{
                  fontFamily: '"Paperlogy-ExtraBold", sans-serif',
                  fontSize: 'clamp(20px, 4.6vw, 32px)',
                  marginBottom: '16px'
                }}>
                  악성 리뷰 모니터링 + 알림
                </h2>
                <p style={{
                  fontFamily: '"Paperlogy-Regular", sans-serif',
                  fontSize: '16px',
                  lineHeight: 1.6
                }}>
                  네이버 플레이스 악성·허위리뷰 모니터링, 적발 시 사장님께 알림드립니다.
                </p>
              </div>
              
              <div style={{ textAlign: 'right' }}>
                <h3 style={{
                  fontFamily: '"Paperlogy-Bold", sans-serif',
                  fontSize: 'clamp(14px, 3.6vw, 20px)',
                  margin: 0
                }}>
                  월
                </h3>
                <span style={{
                  fontFamily: '"Paperlogy-ExtraBold", sans-serif',
                  fontSize: 'clamp(28px, 7vw, 52px)'
                }}>
                  49,000원
                </span>
              </div>
            </div>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div></div>
              <div style={{
                minWidth: '140px',
                height: '45px',
                borderRadius: '25px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '4px 4px 10px rgba(0, 0, 0, 0.2)',
                color: '#fff',
                fontFamily: '"Paperlogy-Bold", sans-serif',
                fontSize: '18px',
                background: 'linear-gradient(135deg, #66B5FF 0%, #AFD8FF 100%)'
              }}>
                <Link href="/signup" style={{
                  color: 'white',
                  textDecoration: 'none'
                }}>
                  영업일 기준 1일 이내 보고
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Container Bottom */}
      <div style={{
        position: 'relative',
        width: '100%',
        height: '150vh',
        overflow: 'hidden'
      }}>
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 50%',
            background: '#000',
            zIndex: -1
          }}
        >
          <source src="/assets/bottom_bg.mp4" type="video/mp4" />
        </video>

        {/* Area 5 - Call to Action */}
        <div id="area5" style={{
          position: 'absolute',
          left: 0,
          right: 0,
          width: '100%',
          margin: 'auto',
          top: 'clamp(160px, 24vh, 350px)'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '1280px',
            margin: 'auto',
            textAlign: 'center',
            color: '#fff',
            padding: '0 20px'
          }}>
            <h4 style={{
              fontFamily: '"Paperlogy-Regular", sans-serif',
              fontSize: 'clamp(12px, 2.8vw, 20px)',
              fontWeight: 400,
              color: 'rgba(255, 255, 255, 0.5)'
            }}>
              리뷰쉴드와 함께
            </h4>

            <h2 style={{
              fontFamily: '"Paperlogy-ExtraBold", sans-serif',
              fontSize: 'clamp(24px, 6.6vw, 64px)',
              margin: '16px 0'
            }}>
              리뷰 걱정 끝!
            </h2>

            <h3 style={{
              fontFamily: '"Paperlogy-Bold", sans-serif',
              fontSize: 'clamp(16px, 4.2vw, 32px)',
              marginBottom: '16px'
            }}>
              지금 시작하세요
            </h3>

            <div style={{
              margin: 'auto',
              maxWidth: 'min(820px, 92vw)'
            }}>
              <img src="/assets/bottom-contents.png" alt="Bottom Contents" style={{ width: '100%', height: 'auto' }} />
            </div>

            <div style={{
              margin: 'auto',
              marginTop: '32px',
              width: 'clamp(160px, 36vw, 215px)',
              height: 'clamp(46px, 12vw, 60px)',
              background: 'linear-gradient(135deg, #66B5FF 0%, #6366FF 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontFamily: '"Paperlogy-Bold", sans-serif',
              fontSize: 'clamp(14px, 3.6vw, 24px)',
              borderRadius: '30px'
            }}>
              <Link href={isAuthenticated ? "/dashboard" : "/signup"} style={{
                color: 'white',
                textDecoration: 'none'
              }}>
                {isAuthenticated ? '대시보드' : '영업일 기준 1일 이내 보고'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}