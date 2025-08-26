import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, requireAuth } from "./auth";
import { insertEventSchema, insertListSchema, insertListItemSchema, insertMessageSchema, profileSchema } from "@shared/schema";
import { z } from "zod";

export function registerRoutes(app: Express): Server {
  // Auth middleware
  setupAuth(app);

  // Profile routes
  app.get('/api/profiles', requireAuth, async (req: any, res) => {
    try {
      if (!req.user.groupId) {
        return res.status(400).json({ message: "User not in a group" });
      }
      const profiles = await storage.getProfiles(req.user.groupId);
      res.json(profiles);
    } catch (error) {
      console.error("Error fetching profiles:", error);
      res.status(500).json({ message: "Failed to fetch profiles" });
    }
  });

  app.post('/api/profiles', requireAuth, async (req: any, res) => {
    try {
      if (!req.user.groupId) {
        return res.status(400).json({ message: "User not in a group" });
      }
      const profileData = profileSchema.parse(req.body);
      const profile = await storage.createProfile({
        groupId: req.user.groupId,
        userId: req.user.id,
        name: profileData.name,
        avatar: profileData.avatar || "👤",
        isActive: true,
      });
      res.json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid profile data", errors: error.errors });
      } else {
        console.error("Error creating profile:", error);
        res.status(500).json({ message: "Failed to create profile" });
      }
    }
  });

  // Event routes
  app.get('/api/events', requireAuth, async (req: any, res) => {
    try {
      if (!req.user.groupId) {
        return res.status(400).json({ message: "User not in a group" });
      }
      const events = await storage.getEvents(req.user.groupId);
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.post('/api/events', requireAuth, async (req: any, res) => {
    try {
      if (!req.user.groupId) {
        return res.status(400).json({ message: "User not in a group" });
      }
      const eventData = insertEventSchema.parse(req.body);
      const { profileId } = req.body;
      const event = await storage.createEvent(req.user.groupId, profileId || null, eventData);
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

  app.patch('/api/events/:id', requireAuth, async (req: any, res) => {
    try {
      if (!req.user.groupId) {
        return res.status(400).json({ message: "User not in a group" });
      }
      const eventId = req.params.id;
      const eventData = insertEventSchema.partial().parse(req.body);
      const event = await storage.updateEvent(eventId, req.user.groupId, eventData);
      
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

  app.delete('/api/events/:id', requireAuth, async (req: any, res) => {
    try {
      if (!req.user.groupId) {
        return res.status(400).json({ message: "User not in a group" });
      }
      const eventId = req.params.id;
      const success = await storage.deleteEvent(eventId, req.user.groupId);
      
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
  app.get('/api/lists', requireAuth, async (req: any, res) => {
    try {
      if (!req.user.groupId) {
        return res.status(400).json({ message: "User not in a group" });
      }
      const lists = await storage.getLists(req.user.groupId);
      res.json(lists);
    } catch (error) {
      console.error("Error fetching lists:", error);
      res.status(500).json({ message: "Failed to fetch lists" });
    }
  });

  app.post('/api/lists', requireAuth, async (req: any, res) => {
    try {
      if (!req.user.groupId) {
        return res.status(400).json({ message: "User not in a group" });
      }
      const listData = insertListSchema.parse(req.body);
      const { profileId } = req.body;
      const list = await storage.createList(req.user.groupId, profileId || null, listData);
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

  app.patch('/api/lists/:id', requireAuth, async (req: any, res) => {
    try {
      if (!req.user.groupId) {
        return res.status(400).json({ message: "User not in a group" });
      }
      const listId = req.params.id;
      const listData = insertListSchema.partial().parse(req.body);
      const list = await storage.updateList(listId, req.user.groupId, listData);
      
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

  app.delete('/api/lists/:id', requireAuth, async (req: any, res) => {
    try {
      if (!req.user.groupId) {
        return res.status(400).json({ message: "User not in a group" });
      }
      const listId = req.params.id;
      const success = await storage.deleteList(listId, req.user.groupId);
      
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
  app.get('/api/lists/:listId/items', requireAuth, async (req: any, res) => {
    try {
      const listId = req.params.listId;
      const items = await storage.getListItems(listId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching list items:", error);
      res.status(500).json({ message: "Failed to fetch list items" });
    }
  });

  app.post('/api/lists/:listId/items', requireAuth, async (req: any, res) => {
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

  app.patch('/api/lists/:listId/items/:itemId', requireAuth, async (req: any, res) => {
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

  app.delete('/api/lists/:listId/items/:itemId', requireAuth, async (req: any, res) => {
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
  app.get('/api/messages', requireAuth, async (req: any, res) => {
    try {
      if (!req.user.groupId) {
        return res.status(400).json({ message: "User not in a group" });
      }
      const messages = await storage.getMessages(req.user.groupId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/messages', requireAuth, async (req: any, res) => {
    try {
      if (!req.user.groupId) {
        return res.status(400).json({ message: "User not in a group" });
      }
      const messageData = insertMessageSchema.parse(req.body);
      const { profileId } = req.body;
      const message = await storage.createMessage(req.user.groupId, profileId || null, messageData);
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
