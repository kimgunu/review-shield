import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertNaverAccountSchema, insertMaliciousReviewSchema, insertReviewReplySchema } from "@shared/schema";

if (!process.env.TOSS_SECRET_KEY) {
  throw new Error('Missing required TossPayments secret: TOSS_SECRET_KEY');
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // TossPayments 결제 요청 생성
  app.post('/api/create-payment', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
      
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
      const naverAccount = await storage.getNaverAccountByUserId(userId);
      res.json(naverAccount);
    } catch (error: any) {
      console.error("Error fetching Naver account:", error);
      res.status(500).json({ message: "Failed to fetch Naver account" });
    }
  });

  // User dashboard data
  app.get('/api/malicious-reviews', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reviews = await storage.getMaliciousReviewsByUserId(userId);
      res.json(reviews);
    } catch (error: any) {
      console.error("Error fetching malicious reviews:", error);
      res.status(500).json({ message: "Failed to fetch malicious reviews" });
    }
  });

  app.get('/api/review-replies', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
