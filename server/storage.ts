import { db } from "./db";
import { users, products, orders, notifications, teamMembers, media, reviews, InsertUser, InsertProduct, InsertOrder, InsertNotification, InsertTeamMember, InsertMedia, InsertReview } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<typeof users.$inferSelect | undefined>;
  getUsers(): Promise<typeof users.$inferSelect[]>;
  getUserByUsername(username: string): Promise<typeof users.$inferSelect | undefined>;
  getUserByDiscordId(discordId: string): Promise<typeof users.$inferSelect | undefined>;
  createUser(user: InsertUser): Promise<typeof users.$inferSelect>;
  updateUserBalance(id: number, balance: number): Promise<void>;
  
  // Products
  getProducts(): Promise<typeof products.$inferSelect[]>;
  createProduct(product: InsertProduct): Promise<typeof products.$inferSelect>;
  deleteProduct(id: number): Promise<void>;
  
  // Orders
  getOrders(): Promise<(typeof orders.$inferSelect & { product: typeof products.$inferSelect })[]>;
  getOrdersByUser(userId: number): Promise<(typeof orders.$inferSelect & { product: typeof products.$inferSelect })[]>;
  createOrder(order: InsertOrder): Promise<typeof orders.$inferSelect>;
  updateOrderStatus(id: number, status: string): Promise<void>;
  
  // Notifications
  getNotifications(userId: number): Promise<typeof notifications.$inferSelect[]>;
  createNotification(notification: InsertNotification): Promise<typeof notifications.$inferSelect>;
  markNotificationRead(id: number): Promise<void>;
  
  // Team
  getTeamMembers(): Promise<typeof teamMembers.$inferSelect[]>;
  createTeamMember(member: InsertTeamMember): Promise<typeof teamMembers.$inferSelect>;
  updateTeamMemberOrder(id: number, orderIndex: number): Promise<void>;
  deleteTeamMember(id: number): Promise<void>;
  
  // Media
  getMedia(): Promise<typeof media.$inferSelect[]>;
  createMedia(m: InsertMedia): Promise<typeof media.$inferSelect>;

  // Orders
  deleteOrder(id: number): Promise<void>;

  // Reviews
  getReviews(): Promise<typeof reviews.$inferSelect[]>;
  createReview(r: InsertReview): Promise<typeof reviews.$inferSelect>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getUsers() {
    return await db.select().from(users);
  }
  async getUserByUsername(username: string) {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  async getUserByDiscordId(discordId: string) {
    const [user] = await db.select().from(users).where(eq(users.discordId, discordId));
    return user;
  }
  async createUser(insertUser: InsertUser) {
    const [user] = await db.insert(users).values({
      ...insertUser,
      uid: "temp"
    }).returning();
    const uid = `#${user.id}`;
    const [updated] = await db.update(users).set({ uid }).where(eq(users.id, user.id)).returning();
    return updated;
  }
  async updateUserBalance(id: number, balance: number) {
    await db.update(users).set({ balance }).where(eq(users.id, id));
  }
  
  async getProducts() {
    return await db.select().from(products);
  }
  async createProduct(p: InsertProduct) {
    const [product] = await db.insert(products).values(p).returning();
    return product;
  }
  async deleteProduct(id: number) {
    await db.delete(products).where(eq(products.id, id));
  }
  
  async getOrders() {
    const rows = await db.select({ order: orders, product: products }).from(orders).innerJoin(products, eq(orders.productId, products.id)).orderBy(desc(orders.createdAt));
    return rows.map(r => ({ ...r.order, product: r.product }));
  }
  async getOrdersByUser(userId: number) {
    const rows = await db.select({ order: orders, product: products }).from(orders).innerJoin(products, eq(orders.productId, products.id)).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
    return rows.map(r => ({ ...r.order, product: r.product }));
  }
  async createOrder(o: InsertOrder) {
    const [order] = await db.insert(orders).values({
      ...o,
      orderUid: `ORD-${Math.floor(Math.random() * 100000)}`
    }).returning();
    return order;
  }
  async updateOrderStatus(id: number, status: string) {
    await db.update(orders).set({ status }).where(eq(orders.id, id));
  }
  
  async getNotifications(userId: number) {
    return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
  }
  async createNotification(n: InsertNotification) {
    const [notif] = await db.insert(notifications).values(n).returning();
    return notif;
  }
  async markNotificationRead(id: number) {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
  }
  
  async getTeamMembers() {
    return await db.select().from(teamMembers).orderBy(teamMembers.orderIndex);
  }
  async createTeamMember(t: InsertTeamMember) {
    const [team] = await db.insert(teamMembers).values(t).returning();
    return team;
  }
  async updateTeamMemberOrder(id: number, orderIndex: number) {
    await db.update(teamMembers).set({ orderIndex }).where(eq(teamMembers.id, id));
  }
  async deleteTeamMember(id: number) {
    await db.delete(teamMembers).where(eq(teamMembers.id, id));
  }
  
  async getMedia() {
    return await db.select().from(media).orderBy(desc(media.createdAt));
  }
  async createMedia(m: InsertMedia) {
    const [med] = await db.insert(media).values(m).returning();
    return med;
  }

  async deleteOrder(id: number) {
    await db.delete(orders).where(eq(orders.id, id));
  }

  async getReviews() {
    return await db.select().from(reviews).orderBy(desc(reviews.createdAt));
  }
  async createReview(r: InsertReview) {
    const [review] = await db.insert(reviews).values(r).returning();
    return review;
  }
}

export const storage = new DatabaseStorage();
