import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, isAdmin } from "./auth";
import { insertNaverAccountSchema, insertMaliciousReviewSchema, insertReviewReplySchema } from "@shared/schema";
import { NaverPlaceAPI } from "./naver-place-api";

if (!process.env.TOSS_SECRET_KEY) {
  console.warn('Warning: TOSS_SECRET_KEY not set. Payment features will be disabled.');
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  setupAuth(app);

  // TossPayments 결제 요청 생성
  app.post('/api/create-payment', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { planType, amount } = req.body;
      
      let user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // 주문 ID 생성 (고유해야 함)
      const orderId = `order_${userId}_${Date.now()}`;
      const customerKey = userId; // 고객 키는 사용자 ID 사용
      
      // 금액 매핑
      const priceMap: Record<string, number> = {
        basic: 0, // 이벤트 가격
        standard: 19800,
        premium: 29800,
        pro: 49800,
        max: 99800,
        single: 9900,
        guide: 220000
      };

      const finalAmount = amount || priceMap[planType] || 0;
      
      // 사용자 구독 정보 업데이트
      await storage.updateUserSubscription(userId, planType, 'pending');

      res.json({
        orderId,
        customerKey,
        amount: finalAmount,
        planType
      });
    } catch (error: any) {
      console.error("Payment creation error:", error);
      res.status(500).json({ message: "Failed to create payment" });
    }
  });

  // TossPayments 결제 승인
  app.post('/api/confirm-payment', isAuthenticated, async (req: any, res) => {
    try {
      const { paymentKey, orderId, amount } = req.body;
      const userId = req.user.id;
      
      // 토스페이먼츠 API 결제 승인 요청
      const tossResponse = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(process.env.TOSS_SECRET_KEY + ':').toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentKey,
          orderId,
          amount
        })
      });

      const paymentResult = await tossResponse.json();
      
      if (tossResponse.ok) {
        // 결제 성공 시 사용자 구독 상태 업데이트
        const orderId = paymentResult.orderId;
        const planType = orderId.includes('basic') ? 'basic' : 
                        orderId.includes('standard') ? 'standard' : 
                        orderId.includes('premium') ? 'premium' : 'basic';
        
        await storage.updateUserSubscription(userId, planType, 'active');
        
        res.json({ success: true, payment: paymentResult });
      } else {
        res.status(400).json({ error: paymentResult });
      }
    } catch (error: any) {
      console.error("Payment confirmation error:", error);
      res.status(500).json({ message: "Failed to confirm payment" });
    }
  });

  // Naver account management
  app.post('/api/naver-accounts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const validatedData = insertNaverAccountSchema.parse({
        ...req.body,
        userId,
      });

      const naverAccount = await storage.createNaverAccount(validatedData);
      res.json(naverAccount);
    } catch (error: any) {
      console.error("Naver account creation error:", error);
      res.status(500).json({ message: "Failed to create Naver account" });
    }
  });

  app.get('/api/naver-accounts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const naverAccount = await storage.getNaverAccountByUserId(userId);
      res.json(naverAccount);
    } catch (error: any) {
      console.error("Error fetching Naver account:", error);
      res.status(500).json({ message: "Failed to fetch Naver account" });
    }
  });

  // 실제 네이버 플레이스 업장 정보 조회
  app.get('/api/business-info/:businessName', isAuthenticated, async (req: any, res) => {
    try {
      const { businessName } = req.params;
      const naverAPI = NaverPlaceAPI.getInstance();
      
      console.log(`Fetching business info for: ${businessName}`);
      const businessInfo = await naverAPI.searchBusiness(businessName);
      
      if (!businessInfo) {
        console.warn(`Business not found: ${businessName}`);
        return res.status(404).json({ message: "업장을 찾을 수 없습니다." });
      }
      
      console.log(`Business info found:`, businessInfo);
      res.json(businessInfo);
    } catch (error: any) {
      console.error("Error fetching business info:", error);
      res.status(500).json({ message: "업장 정보 조회에 실패했습니다.", error: error.message });
    }
  });

  // 실제 네이버 플레이스 리뷰 조회
  app.get('/api/business-reviews/:businessName', isAuthenticated, async (req: any, res) => {
    try {
      const { businessName } = req.params;
      const page = parseInt(req.query.page as string) || 1;
      const naverAPI = NaverPlaceAPI.getInstance();
      
      console.log(`Fetching reviews for: ${businessName}, page: ${page}`);
      const reviews = await naverAPI.getReviews(businessName, page);
      
      // 각 리뷰에 대해 악성 리뷰 탐지 수행
      const reviewsWithAnalysis = await Promise.all(
        reviews.map(async (review) => {
          const analysis = await naverAPI.detectMaliciousReview(review);
          return {
            ...review,
            isMalicious: analysis.isMalicious,
            maliciousScore: analysis.score,
            detectionReason: analysis.reason
          };
        })
      );

      console.log(`Found ${reviewsWithAnalysis.length} reviews`);
      res.json(reviewsWithAnalysis);
    } catch (error: any) {
      console.error("Error fetching business reviews:", error);
      res.status(500).json({ message: "리뷰 조회에 실패했습니다.", error: error.message });
    }
  });

  // 리뷰 통계 정보 조회
  app.get('/api/business-stats/:businessName', isAuthenticated, async (req: any, res) => {
    try {
      const { businessName } = req.params;
      const naverAPI = NaverPlaceAPI.getInstance();
      
      const stats = await naverAPI.getReviewStats(businessName);
      res.json(stats);
    } catch (error: any) {
      console.error("Error fetching business stats:", error);
      res.status(500).json({ message: "통계 조회에 실패했습니다." });
    }
  });

  // 악성 리뷰 자동 탐지 및 저장
  app.post('/api/scan-malicious-reviews/:businessName', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { businessName } = req.params;
      const naverAPI = NaverPlaceAPI.getInstance();
      
      const reviews = await naverAPI.getReviews(businessName);
      const maliciousReviews = [];

      for (const review of reviews) {
        const analysis = await naverAPI.detectMaliciousReview(review);
        
        if (analysis.isMalicious) {
          // 악성 리뷰를 DB에 저장
          const maliciousReview = await storage.createMaliciousReview({
            userId,
            businessName,
            reviewContent: review.content,
            reviewAuthor: review.author,
            detectionScore: analysis.score,
            status: 'pending'
          });
          
          maliciousReviews.push(maliciousReview);
        }
      }

      res.json({
        scannedReviews: reviews.length,
        detectedMalicious: maliciousReviews.length,
        maliciousReviews
      });
    } catch (error: any) {
      console.error("Error scanning malicious reviews:", error);
      res.status(500).json({ message: "악성 리뷰 스캔에 실패했습니다." });
    }
  });

  // 리뷰 답글 자동 생성
  app.post('/api/generate-reply', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { reviewId, reviewContent, reviewRating, businessName } = req.body;
      const naverAPI = NaverPlaceAPI.getInstance();
      
      const mockReview = {
        id: reviewId,
        author: 'user***',
        rating: reviewRating,
        content: reviewContent,
        date: new Date().toISOString().split('T')[0],
        isNew: true
      };

      const generatedReply = await naverAPI.generateReply(mockReview, businessName);
      
      // 생성된 답글을 DB에 저장
      const reviewReply = await storage.createReviewReply({
        userId,
        businessName,
        reviewContent,
        replyContent: generatedReply,
        status: 'draft'
      });

      res.json({
        reply: generatedReply,
        replyRecord: reviewReply
      });
    } catch (error: any) {
      console.error("Error generating reply:", error);
      res.status(500).json({ message: "답글 생성에 실패했습니다." });
    }
  });

  // User dashboard data
  app.get('/api/malicious-reviews', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const reviews = await storage.getMaliciousReviewsByUserId(userId);
      res.json(reviews);
    } catch (error: any) {
      console.error("Error fetching malicious reviews:", error);
      res.status(500).json({ message: "Failed to fetch malicious reviews" });
    }
  });

  app.get('/api/review-replies', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const replies = await storage.getReviewRepliesByUserId(userId);
      res.json(replies);
    } catch (error: any) {
      console.error("Error fetching review replies:", error);
      res.status(500).json({ message: "Failed to fetch review replies" });
    }
  });

  // Admin routes
  app.get('/api/admin/users', isAuthenticated, async (req: any, res) => {
    try {
      // TODO: Add admin role check
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error: any) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get('/api/admin/malicious-reviews', isAuthenticated, async (req: any, res) => {
    try {
      // TODO: Add admin role check
      const reviews = await storage.getAllMaliciousReviews();
      res.json(reviews);
    } catch (error: any) {
      console.error("Error fetching all malicious reviews:", error);
      res.status(500).json({ message: "Failed to fetch malicious reviews" });
    }
  });

  app.patch('/api/admin/malicious-reviews/:id', isAuthenticated, async (req: any, res) => {
    try {
      // TODO: Add admin role check
      const { id } = req.params;
      const { status } = req.body;
      
      const updatedReview = await storage.updateMaliciousReviewStatus(id, status);
      res.json(updatedReview);
    } catch (error: any) {
      console.error("Error updating malicious review:", error);
      res.status(500).json({ message: "Failed to update malicious review" });
    }
  });

  app.get('/api/admin/review-replies', isAuthenticated, async (req: any, res) => {
    try {
      // TODO: Add admin role check
      const replies = await storage.getAllReviewReplies();
      res.json(replies);
    } catch (error: any) {
      console.error("Error fetching all review replies:", error);
      res.status(500).json({ message: "Failed to fetch review replies" });
    }
  });

  app.post('/api/admin/review-replies', isAuthenticated, async (req: any, res) => {
    try {
      // TODO: Add admin role check
      const validatedData = insertReviewReplySchema.parse(req.body);
      const reply = await storage.createReviewReply(validatedData);
      res.json(reply);
    } catch (error: any) {
      console.error("Error creating review reply:", error);
      res.status(500).json({ message: "Failed to create review reply" });
    }
  });

  app.patch('/api/admin/review-replies/:id', isAuthenticated, async (req: any, res) => {
    try {
      // TODO: Add admin role check
      const { id } = req.params;
      const { status } = req.body;
      
      const updatedReply = await storage.updateReviewReplyStatus(id, status);
      res.json(updatedReply);
    } catch (error: any) {
      console.error("Error updating review reply:", error);
      res.status(500).json({ message: "Failed to update review reply" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
