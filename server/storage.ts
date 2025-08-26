import {
  users,
  events,
  lists,
  listItems,
  messages,
  type User,
  type UpsertUser,
  type Event,
  type InsertEvent,
  type List,
  type InsertList,
  type ListItem,
  type InsertListItem,
  type Message,
  type InsertMessage,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Event operations
  getEvents(userId: string): Promise<Event[]>;
  createEvent(userId: string, event: InsertEvent): Promise<Event>;
  updateEvent(eventId: string, userId: string, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(eventId: string, userId: string): Promise<boolean>;
  
  // List operations
  getLists(userId: string): Promise<(List & { items: ListItem[] })[]>;
  createList(userId: string, list: InsertList): Promise<List>;
  updateList(listId: string, userId: string, list: Partial<InsertList>): Promise<List | undefined>;
  deleteList(listId: string, userId: string): Promise<boolean>;
  
  // List item operations
  getListItems(listId: string): Promise<ListItem[]>;
  createListItem(listId: string, item: InsertListItem): Promise<ListItem>;
  updateListItem(itemId: string, item: Partial<InsertListItem>): Promise<ListItem | undefined>;
  deleteListItem(itemId: string): Promise<boolean>;
  
  // Message operations
  getMessages(userId: string): Promise<Message[]>;
  createMessage(userId: string, message: InsertMessage): Promise<Message>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Event operations
  async getEvents(userId: string): Promise<Event[]> {
    return await db
      .select()
      .from(events)
      .where(eq(events.userId, userId))
      .orderBy(desc(events.date));
  }

  async createEvent(userId: string, event: InsertEvent): Promise<Event> {
    const [newEvent] = await db
      .insert(events)
      .values({ ...event, userId })
      .returning();
    return newEvent;
  }

  async updateEvent(eventId: string, userId: string, event: Partial<InsertEvent>): Promise<Event | undefined> {
    const [updatedEvent] = await db
      .update(events)
      .set(event)
      .where(and(eq(events.id, eventId), eq(events.userId, userId)))
      .returning();
    return updatedEvent;
  }

  async deleteEvent(eventId: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(events)
      .where(and(eq(events.id, eventId), eq(events.userId, userId)));
    return result.rowCount > 0;
  }

  // List operations
  async getLists(userId: string): Promise<(List & { items: ListItem[] })[]> {
    const userLists = await db
      .select()
      .from(lists)
      .where(eq(lists.userId, userId))
      .orderBy(desc(lists.createdAt));

    const listsWithItems = await Promise.all(
      userLists.map(async (list) => {
        const items = await this.getListItems(list.id);
        return { ...list, items };
      })
    );

    return listsWithItems;
  }

  async createList(userId: string, list: InsertList): Promise<List> {
    const [newList] = await db
      .insert(lists)
      .values({ ...list, userId })
      .returning();
    return newList;
  }

  async updateList(listId: string, userId: string, list: Partial<InsertList>): Promise<List | undefined> {
    const [updatedList] = await db
      .update(lists)
      .set(list)
      .where(and(eq(lists.id, listId), eq(lists.userId, userId)))
      .returning();
    return updatedList;
  }

  async deleteList(listId: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(lists)
      .where(and(eq(lists.id, listId), eq(lists.userId, userId)));
    return result.rowCount > 0;
  }

  // List item operations
  async getListItems(listId: string): Promise<ListItem[]> {
    return await db
      .select()
      .from(listItems)
      .where(eq(listItems.listId, listId))
      .orderBy(desc(listItems.createdAt));
  }

  async createListItem(listId: string, item: InsertListItem): Promise<ListItem> {
    const [newItem] = await db
      .insert(listItems)
      .values({ ...item, listId })
      .returning();
    return newItem;
  }

  async updateListItem(itemId: string, item: Partial<InsertListItem>): Promise<ListItem | undefined> {
    const [updatedItem] = await db
      .update(listItems)
      .set(item)
      .where(eq(listItems.id, itemId))
      .returning();
    return updatedItem;
  }

  async deleteListItem(itemId: string): Promise<boolean> {
    const result = await db
      .delete(listItems)
      .where(eq(listItems.id, itemId));
    return result.rowCount > 0;
  }

  // Message operations
  async getMessages(userId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.userId, userId))
      .orderBy(desc(messages.createdAt));
  }

  async createMessage(userId: string, message: InsertMessage): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values({ ...message, userId })
      .returning();
    return newMessage;
  }
}

export const storage = new DatabaseStorage();
