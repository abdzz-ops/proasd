import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import createPgSimpleStore from "connect-pg-simple";
import { pool } from "./db";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Database-backed session store for Railway persistence
  const PgSimpleStore = createPgSimpleStore(session);
  const sessionStore = new PgSimpleStore({
    pool,
    tableName: 'session'
  });

  app.use(session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET || 'dev_secret',
    resave: false,
    saveUninitialized: false,
    name: 'sessionId',
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      sameSite: 'lax'
    }
  }));

  setupDiscordBot();

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existing = await storage.getUserByUsername(input.username);
      if (existing) return res.status(400).json({ message: "Username exists" });
      const user = await storage.createUser(input);
      
      if (process.env.REGISTER_WEBHOOK) {
        fetch(process.env.REGISTER_WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: `New user registered: ${user.username} (UID: ${user.uid})` })
        }).catch(console.error);
      }

      (req.session as any).userId = user.id;
      res.status(201).json(user);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    const { username, password } = req.body;
    const user = await storage.getUserByUsername(username);
    if (!user || user.password !== password) return res.status(401).json({ message: "Invalid credentials" });
    (req.session as any).userId = user.id;
    res.json(user);
  });

  app.post(api.auth.adminLogin.path, async (req, res) => {
    const { username, password } = req.body;
    const adminUsername = "paylikeschris";
    const adminPassword = "payisdaddy";
    
    if (username !== adminUsername || password !== adminPassword) {
      return res.status(401).json({ message: "Not an admin" });
    }
    
    const { db } = await import('./db.js');
    const { users } = await import('@shared/schema.js');
    const { eq } = await import('drizzle-orm');
    
    // Try to find existing admin user
    let user = await storage.getUserByUsername(username);
    
    if (!user) {
      // Create new admin user
      user = await storage.createUser({
        username: adminUsername,
        email: `admin@pronto.local`,
        password: adminPassword
      });
    }
    
    // Set admin flag
    await (db as any).update(users).set({ isAdmin: true }).where(eq(users.id, user.id));
    user = await storage.getUser(user.id);

    (req.session as any).userId = user?.id;
    res.json(user);
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!(req.session as any).userId) return res.json(null);
    const user = await storage.getUser((req.session as any).userId);
    res.json(user || null);
  });

  // products
  app.get(api.products.list.path, async (req, res) => {
    const prods = await storage.getProducts();
    res.json(prods);
  });

  app.post(api.products.create.path, async (req, res) => {
    const p = api.products.create.input.parse(req.body);
    const prod = await storage.createProduct(p);
    res.status(201).json(prod);
  });

  app.delete(api.products.delete.path, async (req, res) => {
    await storage.deleteProduct(Number(req.params.id));
    res.json({ success: true });
  });

  // orders
  app.get(api.orders.list.path, async (req, res) => {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const user = await storage.getUser(userId);
    
    if (user && user.isAdmin) {
      const all = await storage.getOrders();
      return res.json(all);
    }
    const userOrders = await storage.getOrdersByUser(userId);
    res.json(userOrders);
  });

  app.post(api.orders.create.path, async (req, res) => {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const user = await storage.getUser(userId);
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const { productId } = req.body;
    const products = await storage.getProducts();
    const product = products.find(p => p.id === productId);
    if (!product) return res.status(400).json({ message: "Product not found" });

    if (user.balance < product.price) {
      return res.status(400).json({ message: "Not enough store credits" });
    }

    await storage.updateUserBalance(user.id, user.balance - product.price);
    const order = await storage.createOrder({ userId: user.id, productId });

    if (process.env.PURCHASE_WEBHOOK) {
      fetch(process.env.PURCHASE_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          embeds: [{
            title: "New Purchase!",
            description: `**User UID:** ${user.uid}\n**Product:** ${product.name}\n**Price:** ${product.price} Credits\n**Order UID:** ${order.orderUid}`,
            color: 0x00ff00
          }]
        })
      }).catch(console.error);
    }

    res.status(201).json(order);
  });

  app.patch(api.orders.updateStatus.path, async (req, res) => {
    const { status } = req.body;
    await storage.updateOrderStatus(Number(req.params.id), status);
    res.json({ success: true });
  });

  app.delete(api.orders.delete.path, async (req, res) => {
    await storage.deleteOrder(Number(req.params.id));
    res.json({ success: true });
  });

  // notifications
  app.get(api.notifications.list.path, async (req, res) => {
    const userId = (req.session as any).userId;
    if (!userId) return res.json([]);
    const notifs = await storage.getNotifications(userId);
    res.json(notifs);
  });
  
  app.post(api.notifications.create.path, async (req, res) => {
    const n = api.notifications.create.input.parse(req.body);
    const notif = await storage.createNotification(n);
    res.status(201).json(notif);
  });

  app.patch(api.notifications.markRead.path, async (req, res) => {
    await storage.markNotificationRead(Number(req.params.id));
    res.json({ success: true });
  });

  // team
  app.get(api.team.list.path, async (req, res) => {
    const t = await storage.getTeamMembers();
    res.json(t);
  });
  app.post(api.team.create.path, async (req, res) => {
    const t = api.team.create.input.parse(req.body);
    const team = await storage.createTeamMember(t);
    res.status(201).json(team);
  });
  app.put(api.team.updateOrder.path, async (req, res) => {
    const updates = req.body;
    for (const u of updates) {
      await storage.updateTeamMemberOrder(u.id, u.orderIndex);
    }
    res.json({ success: true });
  });
  app.delete(api.team.delete.path, async (req, res) => {
    await storage.deleteTeamMember(Number(req.params.id));
    res.json({ success: true });
  });

  // media
  app.get(api.media.list.path, async (req, res) => {
    const m = await storage.getMedia();
    res.json(m);
  });
  app.post(api.media.create.path, async (req, res) => {
    const m = api.media.create.input.parse(req.body);
    const med = await storage.createMedia(m);
    res.status(201).json(med);
  });

  // Credits management
  app.post(api.credits.addCredits.path, async (req, res) => {
    try {
      const { uid, amount } = api.credits.addCredits.input.parse(req.body);
      const uidStr = uid.startsWith('#') ? uid : '#' + uid;
      
      const { db } = await import('./db.js');
      const { users } = await import('@shared/schema.js');
      const { eq } = await import('drizzle-orm');
      
      const [user] = await db.select().from(users).where(eq(users.uid, uidStr));
      if (!user) return res.status(400).json({ message: "User not found" });
      
      const newBalance = user.balance + amount;
      await db.update(users).set({ balance: newBalance }).where(eq(users.id, user.id));
      const updated = await storage.getUser(user.id);
      res.json(updated);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.post(api.credits.removeCredits.path, async (req, res) => {
    try {
      const { uid, amount } = api.credits.removeCredits.input.parse(req.body);
      const uidStr = uid.startsWith('#') ? uid : '#' + uid;
      
      const { db } = await import('./db.js');
      const { users } = await import('@shared/schema.js');
      const { eq } = await import('drizzle-orm');
      
      const [user] = await db.select().from(users).where(eq(users.uid, uidStr));
      if (!user) return res.status(400).json({ message: "User not found" });
      
      const newBalance = Math.max(0, user.balance - amount);
      await db.update(users).set({ balance: newBalance }).where(eq(users.id, user.id));
      const updated = await storage.getUser(user.id);
      res.json(updated);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  app.get(api.credits.getUsers.path, async (req, res) => {
    const allUsers = await storage.getUsers();
    res.json(allUsers);
  });

  // Reviews
  app.get(api.reviews.list.path, async (req, res) => {
    const revs = await storage.getReviews();
    res.json(revs);
  });

  app.post(api.reviews.create.path, async (req, res) => {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    
    try {
      const data = api.reviews.create.input.parse(req.body);
      const review = await storage.createReview(data);
      res.status(201).json(review);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  });

  return httpServer;
}

async function setupDiscordBot() {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) return;

  try {
    const { Client, GatewayIntentBits } = await import("discord.js");
    const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });

    client.on('messageCreate', async (message: any) => {
      if (message.author.bot) return;

      const allowed = ["1243269414900596787", "1294746949525835859", "514734828118343720", "807399177197060136"];
      if (!allowed.includes(message.author.id)) return;
      
      // Only allow commands in specific channel
      const ALLOWED_CHANNEL = "1479958944771477656";
      if (message.channelId !== ALLOWED_CHANNEL) return;

      const content = message.content;
      if (content.startsWith(',addbalance')) {
        const parts = content.split(' ');
        if (parts.length >= 3) {
          const uidStr = parts[1];
          const amount = parseInt(parts[2]);
          const uid = uidStr.startsWith('#') ? uidStr : '#' + uidStr;
          
          const { db } = require('./db');
          const { users } = require('@shared/schema');
          const { eq } = require('drizzle-orm');
          
          const [user] = await db.select().from(users).where(eq(users.uid, uid));
          if (user) {
            await db.update(users).set({ balance: user.balance + amount }).where(eq(users.id, user.id));
            message.reply(`Added ${amount} credits to user ${user.username} (${uid}). New balance: ${user.balance + amount}`);
          } else {
            message.reply('User not found.');
          }
        }
      } else if (content.startsWith(',removebalance')) {
        const parts = content.split(' ');
        if (parts.length >= 3) {
          const uidStr = parts[1];
          const amount = parseInt(parts[2]);
          const uid = uidStr.startsWith('#') ? uidStr : '#' + uidStr;
          
          const { db } = require('./db');
          const { users } = require('@shared/schema');
          const { eq } = require('drizzle-orm');
          
          const [user] = await db.select().from(users).where(eq(users.uid, uid));
          if (user) {
            const newBal = Math.max(0, user.balance - amount);
            await db.update(users).set({ balance: newBal }).where(eq(users.id, user.id));
            message.reply(`Removed ${amount} credits from user ${user.username} (${uid}). New balance: ${newBal}`);
          } else {
            message.reply('User not found.');
          }
        }
      }
    });

    client.login(token).catch(console.error);
  } catch (e) {
    console.error("Failed to start discord bot:", e);
  }
}