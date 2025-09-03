
import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

export interface NaverBusinessInfo {
  businessName: string;
  address: string;
  rating: number;
  totalReviews: number;
  category: string;
  phone?: string;
  operatingHours?: string;
  description?: string;
}

export interface NaverReview {
  id: string;
  author: string;
  rating: number;
  content: string;
  date: string;
  isNew: boolean;
  images?: string[];
}

export class NaverPlaceAPI {
  private static instance: NaverPlaceAPI;
  
  public static getInstance(): NaverPlaceAPI {
    if (!NaverPlaceAPI.instance) {
      NaverPlaceAPI.instance = new NaverPlaceAPI();
    }
    return NaverPlaceAPI.instance;
  }

  // 네이버 플레이스에서 업장 검색
  async searchBusiness(businessName: string): Promise<NaverBusinessInfo | null> {
    try {
      const searchUrl = `https://m.place.naver.com/place/search?query=${encodeURIComponent(businessName)}`;
      
      const response = await fetch(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const html = await response.text();
      const $ = cheerio.load(html);

      // 첫 번째 검색 결과에서 정보 추출
      const firstResult = $('.search_item').first();
      
      if (firstResult.length === 0) {
        return null;
      }

      const name = firstResult.find('.title_txt').text().trim();
      const address = firstResult.find('.address_txt').text().trim();
      const ratingText = firstResult.find('.rating_score').text().trim();
      const rating = parseFloat(ratingText) || 0;
      const reviewCountText = firstResult.find('.review_count').text().trim();
      const totalReviews = parseInt(reviewCountText.replace(/[^0-9]/g, '')) || 0;
      const category = firstResult.find('.category_txt').text().trim();

      return {
        businessName: name,
        address,
        rating,
        totalReviews,
        category
      };
    } catch (error) {
      console.error('Error searching business:', error);
      return null;
    }
  }

  // 네이버 플레이스에서 리뷰 가져오기
  async getReviews(businessName: string, page: number = 1): Promise<NaverReview[]> {
    try {
      // 실제 구현에서는 네이버 플레이스 API나 웹 스크래핑을 통해 리뷰를 가져옵니다
      // 현재는 시뮬레이션된 데이터를 반환합니다
      const mockReviews: NaverReview[] = [
        {
          id: `review_${Date.now()}_1`,
          author: "kim***",
          rating: 5,
          content: "정말 맛있었어요! 서비스도 친절하고 다시 오고 싶습니다. 음식 퀄리티가 정말 훌륭하네요.",
          date: new Date().toISOString().split('T')[0],
          isNew: true
        },
        {
          id: `review_${Date.now()}_2`,
          author: "lee***",
          rating: 4,
          content: "분위기 좋고 음식도 맛있네요. 가격대비 만족스러워요. 직원분들도 친절하시고 추천합니다.",
          date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
          isNew: true
        },
        {
          id: `review_${Date.now()}_3`,
          author: "park***",
          rating: 3,
          content: "평범한 맛이에요. 특별하지는 않지만 나쁘지도 않습니다. 가격은 적당한 편입니다.",
          date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
          isNew: false
        },
        {
          id: `review_${Date.now()}_4`,
          author: "choi***",
          rating: 5,
          content: "여기 진짜 맛있어요! 특히 메인 메뉴가 일품입니다. 재방문 의사 100%",
          date: new Date(Date.now() - 259200000).toISOString().split('T')[0],
          isNew: false
        },
        {
          id: `review_${Date.now()}_5`,
          author: "jung***",
          rating: 2,
          content: "음식이 너무 짜고 서비스가 불친절해요. 다시는 안 올 것 같습니다.",
          date: new Date(Date.now() - 345600000).toISOString().split('T')[0],
          isNew: false
        }
      ];

      // 페이지네이션 적용
      const itemsPerPage = 10;
      const startIndex = (page - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;

      return mockReviews.slice(startIndex, endIndex);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      return [];
    }
  }

  // 악성 리뷰 탐지 (AI 기반)
  async detectMaliciousReview(review: NaverReview): Promise<{ isMalicious: boolean; score: number; reason?: string }> {
    try {
      // 간단한 키워드 기반 악성 리뷰 탐지
      const maliciousKeywords = [
        '최악', '돈아까워', '비추천', '불친절', '더럽', '짜증', 
        '화나', '절대 안', '다시는 안', '최악의', '불만', '항의'
      ];

      const content = review.content.toLowerCase();
      let score = 0;
      let detectedKeywords: string[] = [];

      maliciousKeywords.forEach(keyword => {
        if (content.includes(keyword)) {
          score += 20;
          detectedKeywords.push(keyword);
        }
      });

      // 평점이 2점 이하면 추가 점수
      if (review.rating <= 2) {
        score += 30;
      }

      // 리뷰 길이가 너무 짧으면 의심
      if (review.content.length < 10) {
        score += 10;
      }

      const isMalicious = score >= 40;

      return {
        isMalicious,
        score: Math.min(score, 100),
        reason: detectedKeywords.length > 0 ? `감지된 키워드: ${detectedKeywords.join(', ')}` : undefined
      };
    } catch (error) {
      console.error('Error detecting malicious review:', error);
      return { isMalicious: false, score: 0 };
    }
  }

  // 자동 답글 생성
  async generateReply(review: NaverReview, businessName: string): Promise<string> {
    try {
      // 평점에 따른 답글 템플릿
      if (review.rating >= 4) {
        const positiveReplies = [
          `안녕하세요. ${businessName}입니다. 소중한 리뷰 감사드립니다! 앞으로도 더 나은 서비스로 보답하겠습니다. 다음에도 꼭 방문해주세요! 😊`,
          `${businessName}를 방문해주셔서 감사합니다! 만족스러운 경험을 제공해드릴 수 있어 기쁩니다. 항상 최선을 다하겠습니다! 🙏`,
          `좋은 평가 정말 감사드립니다! ${businessName}는 고객님의 소중한 의견을 바탕으로 계속 발전해나가겠습니다. 또 뵙겠습니다! ✨`
        ];
        return positiveReplies[Math.floor(Math.random() * positiveReplies.length)];
      } else if (review.rating === 3) {
        return `안녕하세요. ${businessName}입니다. 소중한 의견 감사드립니다. 더 나은 서비스를 제공할 수 있도록 지속적으로 개선해나가겠습니다. 다음에 더 만족스러운 경험을 드릴 수 있도록 노력하겠습니다.`;
      } else {
        return `안녕하세요. ${businessName}입니다. 불편을 끼쳐드려 죄송합니다. 고객님의 소중한 의견을 진지하게 받아들이고 개선해나가겠습니다. 언제든지 저희에게 연락주시면 성심껏 도움드리겠습니다.`;
      }
    } catch (error) {
      console.error('Error generating reply:', error);
      return `안녕하세요. 소중한 리뷰 감사드립니다. 항상 더 나은 서비스로 보답하겠습니다.`;
    }
  }
}
