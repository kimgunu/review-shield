import {
  users,
  naverAccounts,
  maliciousReviews,
  reviewReplies,
  type User,
  type InsertUser,
  type NaverAccount,
  type InsertNaverAccount,
  type MaliciousReview,
  type InsertMaliciousReview,
  type ReviewReply,
  type InsertReviewReply,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations for email/password auth
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User>;
  updateUserSubscription(userId: string, planType: string, status: string): Promise<User>;
  
  // Naver account operations
  createNaverAccount(naverAccount: InsertNaverAccount): Promise<NaverAccount>;
  getNaverAccountByUserId(userId: string): Promise<NaverAccount | undefined>;
  updateNaverAccount(id: string, updates: Partial<InsertNaverAccount>): Promise<NaverAccount>;
  
  // Malicious review operations
  createMaliciousReview(review: InsertMaliciousReview): Promise<MaliciousReview>;
  getMaliciousReviewsByUserId(userId: string): Promise<MaliciousReview[]>;
  getAllMaliciousReviews(): Promise<MaliciousReview[]>;
  updateMaliciousReviewStatus(id: string, status: string): Promise<MaliciousReview>;
  
  // Review reply operations
  createReviewReply(reply: InsertReviewReply): Promise<ReviewReply>;
  getReviewRepliesByUserId(userId: string): Promise<ReviewReply[]>;
  getAllReviewReplies(): Promise<ReviewReply[]>;
  updateReviewReplyStatus(id: string, status: string): Promise<ReviewReply>;
  
  // Admin operations
  getAllUsers(): Promise<User[]>;
  getUsersWithSubscriptions(): Promise<User[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserSubscription(userId: string, planType: string, status: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        subscriptionPlan: planType,
        subscriptionStatus: status,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Naver account operations
  async createNaverAccount(naverAccount: InsertNaverAccount): Promise<NaverAccount> {
    const [account] = await db
      .insert(naverAccounts)
      .values(naverAccount)
      .returning();
    return account;
  }

  async getNaverAccountByUserId(userId: string): Promise<NaverAccount | undefined> {
    const [account] = await db
      .select()
      .from(naverAccounts)
      .where(eq(naverAccounts.userId, userId));
    return account;
  }

  async updateNaverAccount(id: string, updates: Partial<InsertNaverAccount>): Promise<NaverAccount> {
    const [account] = await db
      .update(naverAccounts)
      .set(updates)
      .where(eq(naverAccounts.id, id))
      .returning();
    return account;
  }

  // Review reply operations
  async createReviewReply(reply: InsertReviewReply): Promise<ReviewReply> {
    const [reviewReply] = await db
      .insert(reviewReplies)
      .values(reply)
      .returning();
    return reviewReply;
  }

  async getReviewRepliesByUserId(userId: string): Promise<ReviewReply[]> {
    return await db
      .select()
      .from(reviewReplies)
      .where(eq(reviewReplies.userId, userId))
      .orderBy(desc(reviewReplies.createdAt));
  }

  async getAllReviewReplies(): Promise<ReviewReply[]> {
    return await db
      .select()
      .from(reviewReplies)
      .orderBy(desc(reviewReplies.createdAt));
  }

  async updateReviewReplyStatus(id: string, status: string): Promise<ReviewReply> {
    const [reply] = await db
      .update(reviewReplies)
      .set({ status })
      .where(eq(reviewReplies.id, id))
      .returning();
    return reply;
  }

  // Malicious review operations
  async createMaliciousReview(review: InsertMaliciousReview): Promise<MaliciousReview> {
    const [maliciousReview] = await db
      .insert(maliciousReviews)
      .values(review)
      .returning();
    return maliciousReview;
  }

  async getMaliciousReviewsByUserId(userId: string): Promise<MaliciousReview[]> {
    return await db
      .select()
      .from(maliciousReviews)
      .where(eq(maliciousReviews.userId, userId))
      .orderBy(desc(maliciousReviews.createdAt));
  }

  async getAllMaliciousReviews(): Promise<MaliciousReview[]> {
    return await db
      .select()
      .from(maliciousReviews)
      .orderBy(desc(maliciousReviews.createdAt));
  }

  async updateMaliciousReviewStatus(id: string, status: string): Promise<MaliciousReview> {
    const [review] = await db
      .update(maliciousReviews)
      .set({
        status,
        reportedAt: status === 'reported' ? new Date() : undefined,
        removedAt: status === 'removed' ? new Date() : undefined,
      })
      .where(eq(maliciousReviews.id, id))
      .returning();
    return review;
  }

  // Review reply operations
  async createReviewReply(reply: InsertReviewReply): Promise<ReviewReply> {
    const [reviewReply] = await db
      .insert(reviewReplies)
      .values(reply)
      .returning();
    return reviewReply;
  }

  async getReviewRepliesByUserId(userId: string): Promise<ReviewReply[]> {
    return await db
      .select()
      .from(reviewReplies)
      .where(eq(reviewReplies.userId, userId))
      .orderBy(desc(reviewReplies.createdAt));
  }

  async getAllReviewReplies(): Promise<ReviewReply[]> {
    return await db
      .select()
      .from(reviewReplies)
      .orderBy(desc(reviewReplies.createdAt));
  }

  async updateReviewReplyStatus(id: string, status: string): Promise<ReviewReply> {
    const [reply] = await db
      .update(reviewReplies)
      .set({
        status,
        publishedAt: status === 'published' ? new Date() : undefined,
      })
      .where(eq(reviewReplies.id, id))
      .returning();
    return reply;
  }

  // Admin operations
  async getAllUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));
  }

  async getUsersWithSubscriptions(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.subscriptionStatus, 'active'))
      .orderBy(desc(users.createdAt));
  }
}

export const storage = new DatabaseStorage();
