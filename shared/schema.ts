import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  businessName: varchar("business_name"),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  subscriptionPlan: varchar("subscription_plan"), // 'basic', 'standard', 'premium'
  subscriptionStatus: varchar("subscription_status"), // 'active', 'canceled', 'past_due'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Naver account connections
export const naverAccounts = pgTable("naver_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  naverId: varchar("naver_id").notNull(),
  naverPassword: text("naver_password").notNull(), // encrypted
  businessName: varchar("business_name").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Malicious reviews detected
export const maliciousReviews = pgTable("malicious_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  businessName: varchar("business_name").notNull(),
  reviewContent: text("review_content").notNull(),
  reviewAuthor: varchar("review_author"),
  detectionScore: integer("detection_score"), // AI confidence score (0-100)
  status: varchar("status").notNull(), // 'pending', 'reported', 'removed', 'ignored'
  reportedAt: timestamp("reported_at"),
  removedAt: timestamp("removed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Review replies
export const reviewReplies = pgTable("review_replies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  businessName: varchar("business_name").notNull(),
  originalReview: text("original_review").notNull(),
  replyContent: text("reply_content").notNull(),
  reviewAuthor: varchar("review_author"),
  rating: integer("rating"), // 1-5 stars
  status: varchar("status").notNull(), // 'pending', 'published'
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Type exports
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertNaverAccount = typeof naverAccounts.$inferInsert;
export type NaverAccount = typeof naverAccounts.$inferSelect;

export type InsertMaliciousReview = typeof maliciousReviews.$inferInsert;
export type MaliciousReview = typeof maliciousReviews.$inferSelect;

export type InsertReviewReply = typeof reviewReplies.$inferInsert;
export type ReviewReply = typeof reviewReplies.$inferSelect;

// Validation schemas
export const insertNaverAccountSchema = createInsertSchema(naverAccounts).omit({
  id: true,
  createdAt: true,
});

export const insertMaliciousReviewSchema = createInsertSchema(maliciousReviews).omit({
  id: true,
  createdAt: true,
});

export const insertReviewReplySchema = createInsertSchema(reviewReplies).omit({
  id: true,
  createdAt: true,
});
