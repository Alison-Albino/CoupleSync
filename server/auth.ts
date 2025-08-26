import { Express, RequestHandler } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import connectPg from "connect-pg-simple";

const scryptAsync = promisify(scrypt);

// Hash password function
async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

// Compare passwords function
async function comparePasswords(supplied: string, stored: string): Promise<boolean> {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      groupId: string | null;
    }
    
    interface Request {
      user?: User;
    }
  }
}

export function setupAuth(app: Express) {
  // Session configuration
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true,
    ttl: sessionTtl,
    tableName: "sessions",
  });

  app.set("trust proxy", 1);
  app.use(session({
    secret: process.env.SESSION_SECRET || "your-secret-key-here",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      maxAge: sessionTtl,
    },
  }));

  // Helper functions for sessions
  function loginUser(req: any, user: { id: string; email: string; groupId: string | null }) {
    req.session.user = user;
  }

  function logoutUser(req: any) {
    req.session.user = null;
  }

  function getSessionUser(req: any): Express.User | null {
    return req.session.user || null;
  }

  // Add user to request object
  app.use((req: any, res, next) => {
    req.user = getSessionUser(req);
    next();
  });

  // Register route
  app.post("/api/register", async (req, res) => {
    try {
      const { email, password, groupName, profileName, avatar } = req.body;

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await hashPassword(password);

      // Create group
      const group = await storage.createGroup({ name: groupName });

      // Create user
      const user = await storage.createUser({
        email,
        password: hashedPassword,
        groupId: group.id,
      });

      // Create profile
      await storage.createProfile({
        groupId: group.id,
        userId: user.id,
        name: profileName,
        avatar: avatar || "👤",
        isActive: true,
      });

      // Login user
      loginUser(req, { id: user.id, email: user.email, groupId: user.groupId });

      res.status(201).json({ user: { id: user.id, email: user.email, groupId: user.groupId } });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Login route
  app.post("/api/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await storage.getUserByEmail(email);
      if (!user || !(await comparePasswords(password, user.password))) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Login user
      loginUser(req, { id: user.id, email: user.email, groupId: user.groupId });

      res.json({ user: { id: user.id, email: user.email, groupId: user.groupId } });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Logout route
  app.post("/api/logout", (req, res) => {
    logoutUser(req);
    res.json({ message: "Logged out successfully" });
  });

  // Get current user
  app.get("/api/user", (req, res) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    res.json({ user: req.user });
  });
}

// Authentication middleware
export const requireAuth: RequestHandler = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
};