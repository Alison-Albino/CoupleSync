import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertEventSchema, insertListSchema, insertListItemSchema, insertMessageSchema } from "@shared/schema";
import { z } from "zod";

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

  // Update user profile (partner name, anniversary)
  app.patch('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { partnerName, anniversaryDate } = req.body;
      
      const user = await storage.upsertUser({
        id: userId,
        email: req.user.claims.email,
        firstName: req.user.claims.first_name,
        lastName: req.user.claims.last_name,
        profileImageUrl: req.user.claims.profile_image_url,
        partnerName,
        anniversaryDate,
      });
      
      res.json(user);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Event routes
  app.get('/api/events', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const events = await storage.getEvents(userId);
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.post('/api/events', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const eventData = insertEventSchema.parse(req.body);
      const event = await storage.createEvent(userId, eventData);
      res.json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid event data", errors: error.errors });
      } else {
        console.error("Error creating event:", error);
        res.status(500).json({ message: "Failed to create event" });
      }
    }
  });

  app.patch('/api/events/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const eventId = req.params.id;
      const eventData = insertEventSchema.partial().parse(req.body);
      const event = await storage.updateEvent(eventId, userId, eventData);
      
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      res.json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid event data", errors: error.errors });
      } else {
        console.error("Error updating event:", error);
        res.status(500).json({ message: "Failed to update event" });
      }
    }
  });

  app.delete('/api/events/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const eventId = req.params.id;
      const success = await storage.deleteEvent(eventId, userId);
      
      if (!success) {
        return res.status(404).json({ message: "Event not found" });
      }
      
      res.json({ message: "Event deleted successfully" });
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ message: "Failed to delete event" });
    }
  });

  // List routes
  app.get('/api/lists', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const lists = await storage.getLists(userId);
      res.json(lists);
    } catch (error) {
      console.error("Error fetching lists:", error);
      res.status(500).json({ message: "Failed to fetch lists" });
    }
  });

  app.post('/api/lists', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const listData = insertListSchema.parse(req.body);
      const list = await storage.createList(userId, listData);
      res.json(list);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid list data", errors: error.errors });
      } else {
        console.error("Error creating list:", error);
        res.status(500).json({ message: "Failed to create list" });
      }
    }
  });

  app.patch('/api/lists/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const listId = req.params.id;
      const listData = insertListSchema.partial().parse(req.body);
      const list = await storage.updateList(listId, userId, listData);
      
      if (!list) {
        return res.status(404).json({ message: "List not found" });
      }
      
      res.json(list);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid list data", errors: error.errors });
      } else {
        console.error("Error updating list:", error);
        res.status(500).json({ message: "Failed to update list" });
      }
    }
  });

  app.delete('/api/lists/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const listId = req.params.id;
      const success = await storage.deleteList(listId, userId);
      
      if (!success) {
        return res.status(404).json({ message: "List not found" });
      }
      
      res.json({ message: "List deleted successfully" });
    } catch (error) {
      console.error("Error deleting list:", error);
      res.status(500).json({ message: "Failed to delete list" });
    }
  });

  // List item routes
  app.get('/api/lists/:listId/items', isAuthenticated, async (req: any, res) => {
    try {
      const listId = req.params.listId;
      const items = await storage.getListItems(listId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching list items:", error);
      res.status(500).json({ message: "Failed to fetch list items" });
    }
  });

  app.post('/api/lists/:listId/items', isAuthenticated, async (req: any, res) => {
    try {
      const listId = req.params.listId;
      const itemData = insertListItemSchema.parse(req.body);
      const item = await storage.createListItem(listId, itemData);
      res.json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid item data", errors: error.errors });
      } else {
        console.error("Error creating list item:", error);
        res.status(500).json({ message: "Failed to create list item" });
      }
    }
  });

  app.patch('/api/lists/:listId/items/:itemId', isAuthenticated, async (req: any, res) => {
    try {
      const itemId = req.params.itemId;
      const itemData = insertListItemSchema.partial().parse(req.body);
      const item = await storage.updateListItem(itemId, itemData);
      
      if (!item) {
        return res.status(404).json({ message: "List item not found" });
      }
      
      res.json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid item data", errors: error.errors });
      } else {
        console.error("Error updating list item:", error);
        res.status(500).json({ message: "Failed to update list item" });
      }
    }
  });

  app.delete('/api/lists/:listId/items/:itemId', isAuthenticated, async (req: any, res) => {
    try {
      const itemId = req.params.itemId;
      const success = await storage.deleteListItem(itemId);
      
      if (!success) {
        return res.status(404).json({ message: "List item not found" });
      }
      
      res.json({ message: "List item deleted successfully" });
    } catch (error) {
      console.error("Error deleting list item:", error);
      res.status(500).json({ message: "Failed to delete list item" });
    }
  });

  // Message routes
  app.get('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getMessages(userId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messageData = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(userId, messageData);
      res.json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid message data", errors: error.errors });
      } else {
        console.error("Error creating message:", error);
        res.status(500).json({ message: "Failed to create message" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
