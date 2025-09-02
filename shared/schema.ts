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

// User storage table with email/password auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull().unique(),
  password: varchar("password").notNull(), // hashed password
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  businessName: varchar("business_name"),
  role: varchar("role").default("user").notNull(), // 'user' or 'admin'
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
export type InsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const loginSchema = z.object({
  email: z.string().email('유효한 이메일을 입력해주세요'),
  password: z.string().min(6, '비밀번호는 6자 이상이어야 합니다'),
});
export const registerSchema = insertUserSchema.extend({
  email: z.string().email('유효한 이메일을 입력해주세요'),
  password: z.string().min(6, '비밀번호는 6자 이상이어야 합니다'),
  firstName: z.string().min(1, '이름을 입력해주세요'),
  businessName: z.string().min(1, '사업장명을 입력해주세요'),
}).omit({ role: true, stripeCustomerId: true, stripeSubscriptionId: true, subscriptionPlan: true, subscriptionStatus: true });

export type LoginData = z.infer<typeof loginSchema>;
export type RegisterData = z.infer<typeof registerSchema>;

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
